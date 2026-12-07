import { NO_PROVIDERS_MESSAGE, PROVIDERS_BUSY_MESSAGE } from "./answer-policy";
import {
  buildProviderRequest,
  preferredProviderOrder,
  PROVIDERS,
  type ChatTurn,
  type ModelTier,
  type ProviderId,
  type ProviderModel,
  type ProviderSpec,
} from "./provider-catalog";
import {
  cooldownRemaining,
  isCoolingDown,
  markFailure,
  markSuccess,
  NaatProviderError,
  ProviderHttpError,
} from "./provider-health";
import { researchFetch } from "./research-fetch.server";

export { NaatProviderError, ProviderHttpError };

const MAX_ATTEMPTS = 4;

function providerKey(spec: ProviderSpec, env: NodeJS.ProcessEnv) {
  return env[spec.envKey]?.trim() ?? "";
}

export function configuredProviders(env: NodeJS.ProcessEnv = process.env) {
  return PROVIDERS.filter((provider) => providerKey(provider, env).length > 0);
}

export function hasConfiguredProvider(env: NodeJS.ProcessEnv = process.env) {
  return configuredProviders(env).length > 0;
}

export function candidatesFor(
  kind: ModelTier | "perspective",
  env: NodeJS.ProcessEnv = process.env,
  now = Date.now(),
) {
  const configured = preferredProviderOrder(kind).flatMap((id) => {
    const spec = PROVIDERS.find((provider) => provider.id === id);
    if (!spec || !providerKey(spec, env)) return [];
    return [spec];
  });
  const ready = configured.filter((provider) => !isCoolingDown(provider.id, now));
  if (ready.length > 0) return ready;
  return [...configured]
    .sort((a, b) => cooldownRemaining(a.id, now) - cooldownRemaining(b.id, now))
    .slice(0, 1);
}

function retryAfterMs(header: string | null) {
  if (!header) return undefined;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(header);
  if (Number.isNaN(date)) return undefined;
  return Math.max(0, date - Date.now());
}

function readTextContent(payload: unknown) {
  if (!payload || typeof payload !== "object") return "";
  const json = payload as {
    output_text?: unknown;
    choices?: Array<{ message?: { content?: unknown } }>;
    output?: Array<{ content?: Array<{ text?: unknown }> }>;
  };
  if (typeof json.output_text === "string") return json.output_text;
  const content = json.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part && typeof part.text === "string")
          return part.text;
        return "";
      })
      .join("");
  }
  return (json.output ?? [])
    .flatMap((item) => item.content ?? [])
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("");
}

function readStreamDelta(payload: unknown) {
  if (!payload || typeof payload !== "object") return "";
  const json = payload as {
    type?: unknown;
    delta?: unknown;
    choices?: Array<{ delta?: { content?: unknown } }>;
  };
  const content = json.choices?.[0]?.delta?.content;
  if (typeof content === "string") return content;
  if (json.type === "response.output_text.delta" && typeof json.delta === "string")
    return json.delta;
  return "";
}

async function postProvider(
  spec: ProviderSpec,
  model: ProviderModel,
  messages: ChatTurn[],
  stream: boolean,
  maxTokens: number,
  timeoutMs: number,
  signal: AbortSignal | undefined,
  env: NodeJS.ProcessEnv,
) {
  const key = providerKey(spec, env);
  if (!key) throw new ProviderHttpError(401);
  const request = buildProviderRequest(spec, model, messages, stream, maxTokens);
  const deadline = AbortSignal.timeout(timeoutMs);
  try {
    const response = await researchFetch(
      request.url,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          ...spec.headers,
        },
        body: JSON.stringify(request.body),
      },
      timeoutMs,
      signal ? AbortSignal.any([deadline, signal]) : deadline,
    );
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      throw new ProviderHttpError(
        response.status,
        retryAfterMs(response.headers.get("retry-after")),
      );
    }
    return response;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof ProviderHttpError) throw error;
    if (deadline.aborted) throw new ProviderHttpError(408);
    throw new ProviderHttpError(503);
  }
}

function noteFailure(id: ProviderId, error: unknown) {
  if (error instanceof ProviderHttpError) {
    markFailure(id, error.status, Date.now(), error.retryAfterMs);
    console.warn("naat_provider_failed", id, error.status);
    return;
  }
  markFailure(id, 503);
  console.warn("naat_provider_failed", id, "unavailable");
}

async function readSseDeltas(
  response: Response,
  onDelta: (delta: string) => void,
  signal?: AbortSignal,
) {
  const reader = response.body?.getReader();
  if (!reader) throw new ProviderHttpError(502);
  const decoder = new TextDecoder();
  let buffer = "";
  let wrote = false;
  try {
    while (!signal?.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const data = trimmed.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        try {
          const delta = readStreamDelta(JSON.parse(data) as unknown);
          if (!delta) continue;
          wrote = true;
          onDelta(delta);
        } catch {
          // Ignore keep-alives and non-JSON lines.
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  if (signal?.aborted) throw new DOMException("aborted", "AbortError");
  if (!wrote) throw new ProviderHttpError(502);
}

type Completion = {
  text: string;
  providerId: ProviderId;
  providerLabel: string;
  model: string;
};

function normalizeProviderError(error: unknown) {
  if (error instanceof ProviderHttpError) return error;
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return new ProviderHttpError(408);
  }
  return new ProviderHttpError(503);
}

async function attemptProvider(
  spec: ProviderSpec,
  tier: ModelTier,
  messages: ChatTurn[],
  maxTokens: number,
  timeoutMs: number,
  signal: AbortSignal | undefined,
  env: NodeJS.ProcessEnv,
  stream: { onDelta: (delta: string) => void } | undefined,
  accept?: (text: string) => void,
): Promise<Completion | "next"> {
  const models = spec.models[tier];
  for (let index = 0; index < models.length; index += 1) {
    const model = models[index];
    if (!model) continue;
    const done = (): Completion => ({
      text: "",
      providerId: spec.id,
      providerLabel: spec.label,
      model: model.id,
    });
    let streamed = "";
    try {
      const response = await postProvider(
        spec,
        model,
        messages,
        !!stream,
        maxTokens,
        timeoutMs,
        signal,
        env,
      );
      if (stream) {
        await readSseDeltas(
          response,
          (delta) => {
            streamed += delta;
            stream.onDelta(delta);
          },
          signal,
        );
        if (!streamed.trim()) throw new ProviderHttpError(502);
        markSuccess(spec.id);
        return { ...done(), text: streamed };
      }
      const text = readTextContent(await response.json()).trim();
      if (!text) throw new ProviderHttpError(502);
      try {
        accept?.(text);
      } catch {
        markSuccess(spec.id);
        return "next";
      }
      markSuccess(spec.id);
      return { ...done(), text };
    } catch (error) {
      if (signal?.aborted) throw error;
      if (streamed.length > 0) {
        noteFailure(spec.id, normalizeProviderError(error));
        return { ...done(), text: streamed };
      }
      const http = normalizeProviderError(error);
      const trySibling =
        (http.status === 400 ||
          http.status === 404 ||
          http.status === 502 ||
          http.status === 503) &&
        index < models.length - 1;
      if (trySibling) continue;
      noteFailure(spec.id, http);
      return "next";
    }
  }
  return "next";
}

function requireCandidates(kind: ModelTier, env: NodeJS.ProcessEnv) {
  if (!hasConfiguredProvider(env))
    throw new NaatProviderError("no_providers", NO_PROVIDERS_MESSAGE);
  return candidatesFor(kind, env).slice(0, MAX_ATTEMPTS);
}

export async function completeWithFallback(options: {
  messages: ChatTurn[];
  tier: ModelTier;
  maxTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
  env?: NodeJS.ProcessEnv;
  accept?: (text: string) => void;
}): Promise<Completion> {
  const env = options.env ?? process.env;
  const candidates = requireCandidates(options.tier, env);
  for (const spec of candidates) {
    const result = await attemptProvider(
      spec,
      options.tier,
      options.messages,
      options.maxTokens ?? 1200,
      options.timeoutMs ?? spec.timeoutMs,
      options.signal,
      env,
      undefined,
      options.accept,
    );
    if (result !== "next") return result;
  }
  throw new NaatProviderError("all_failed", PROVIDERS_BUSY_MESSAGE);
}

export async function streamWithFallback(options: {
  messages: ChatTurn[];
  tier: ModelTier;
  maxTokens?: number;
  signal?: AbortSignal;
  env?: NodeJS.ProcessEnv;
  onDelta: (delta: string) => void;
}): Promise<Completion> {
  const env = options.env ?? process.env;
  const candidates = requireCandidates(options.tier, env);
  for (const spec of candidates) {
    let sent = "";
    try {
      const result = await attemptProvider(
        spec,
        options.tier,
        options.messages,
        options.maxTokens ?? 1400,
        spec.timeoutMs,
        options.signal,
        env,
        {
          onDelta: (delta) => {
            sent += delta;
            options.onDelta(delta);
          },
        },
      );
      if (result !== "next") return result;
    } catch (error) {
      if (options.signal?.aborted) throw error;
      if (sent.length > 0) {
        return {
          text: sent,
          providerId: spec.id,
          providerLabel: spec.label,
          model: spec.models[options.tier][0]?.id ?? spec.id,
        };
      }
    }
  }
  throw new NaatProviderError("all_failed", PROVIDERS_BUSY_MESSAGE);
}

/** Stream one draft provider. Used in parallel with synthesis so the first token is not blocked. */
export async function streamWithProvider(
  spec: ProviderSpec,
  messages: ChatTurn[],
  options: {
    timeoutMs: number;
    signal?: AbortSignal;
    env?: NodeJS.ProcessEnv;
    onDelta: (delta: string) => void;
  },
) {
  const env = options.env ?? process.env;
  const model = spec.models.fast[0];
  if (!model) throw new ProviderHttpError(404);
  let text = "";
  try {
    const response = await postProvider(
      spec,
      model,
      messages,
      true,
      500,
      options.timeoutMs,
      options.signal,
      env,
    );
    await readSseDeltas(
      response,
      (delta) => {
        text += delta;
        options.onDelta(delta);
      },
      options.signal,
    );
    if (!text.trim()) throw new ProviderHttpError(502);
    markSuccess(spec.id);
    return { text: text.trim(), model: model.id };
  } catch (error) {
    if (options.signal?.aborted) throw error;
    if (text.trim()) {
      noteFailure(spec.id, normalizeProviderError(error));
      return { text: text.trim(), model: model.id };
    }
    noteFailure(spec.id, error);
    throw error;
  }
}

/** One provider, used for an independent draft. Failures cool that provider down. */
export async function completeWithProvider(
  spec: ProviderSpec,
  messages: ChatTurn[],
  options: { timeoutMs: number; signal?: AbortSignal; env?: NodeJS.ProcessEnv },
) {
  const env = options.env ?? process.env;
  const model = spec.models.fast[0];
  if (!model) throw new ProviderHttpError(404);
  try {
    const response = await postProvider(
      spec,
      model,
      messages,
      false,
      700,
      options.timeoutMs,
      options.signal,
      env,
    );
    const text = readTextContent(await response.json()).trim();
    if (!text) throw new ProviderHttpError(502);
    markSuccess(spec.id);
    return { text, model: model.id };
  } catch (error) {
    if (options.signal?.aborted) throw error;
    noteFailure(spec.id, error);
    throw error;
  }
}
