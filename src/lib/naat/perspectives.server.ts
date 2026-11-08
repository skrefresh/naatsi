import type { NaatPerspective, NaatSource, QueryLanguage } from "./types";
import { SPANISH_ANSWER_INSTRUCTION, PERSPECTIVE_TIMEOUT_MS } from './answer-policy';
import { researchFetch } from './research-fetch.server';

// Independent AI drafts used by the cross-check step. Each provider answers
// from the same sources; failures are reported as "unavailable" and never
// block the final answer.

type Provider = {
  id: string;
  label: string;
  model: string;
  envKey: string;
  call: (key: string, system: string, prompt: string, signal?: AbortSignal) => Promise<string>;
};

async function chatCompletions(url: string, key: string, model: string, system: string, prompt: string, extra: Record<string, string> = {}, signal?: AbortSignal) {
  const res = await researchFetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...extra },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    }),
  }, PERSPECTIVE_TIMEOUT_MS, signal);
  if (!res.ok) throw new Error(`${res.status}`);
  const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return json.choices?.[0]?.message?.content?.trim() ?? "";
}

const PROVIDERS: Provider[] = [
  {
    id: "openai",
    label: "OpenAI",
    model: "gpt-4o-mini",
    envKey: "OPENAI_API_KEY",
    call: (k, s, p, signal) => chatCompletions("https://api.openai.com/v1/chat/completions", k, "gpt-4o-mini", s, p, {}, signal),
  },
  {
    id: "gemini",
    label: "Google Gemini",
    model: "gemini-flash-latest",
    envKey: "GEMINI_API_KEY",
    call: async (k, s, p, signal) => {
      const res = await researchFetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",
        {
          method: "POST",
          headers: { "x-goog-api-key": k, "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: s }] },
            contents: [{ role: "user", parts: [{ text: p }] }],
          }),
        }, PERSPECTIVE_TIMEOUT_MS, signal,
      );
      if (!res.ok) throw new Error(`${res.status}`);
      const json = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
      return (json.candidates?.[0]?.content?.parts ?? []).map((part) => part.text ?? "").join("").trim();
    },
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    model: "deepseek-chat",
    envKey: "DEEPSEEK_API_KEY",
    call: (k, s, p, signal) => chatCompletions("https://api.deepseek.com/chat/completions", k, "deepseek-chat", s, p, {}, signal),
  },
  {
    id: "openrouter",
    label: "Meta Llama (OpenRouter)",
    model: "meta-llama/llama-3.3-70b-instruct",
    envKey: "OPENROUTER_API_KEY",
    call: (k, s, p, signal) =>
      chatCompletions("https://openrouter.ai/api/v1/chat/completions", k, "meta-llama/llama-3.3-70b-instruct", s, p, {
        "HTTP-Referer": "https://naat.si",
        "X-Title": "Naat.si",
      }, signal),
  },
];

export type Draft = NaatPerspective & { text: string };

export async function collectPerspectives(
  question: string,
  language: QueryLanguage,
  sources: NaatSource[],
  signal?: AbortSignal,
): Promise<Draft[]> {
  const lang = "Spanish";
  const system = SPANISH_ANSWER_INSTRUCTION + '\n' +
    "You are one of several independent research assistants. Answer only from the supplied excerpts, cite them as [1], [2]. Never invent facts. Take a Mexican perspective first, then Latin American: prioritize Mexican data, laws, prices, institutions and context, and only then wider Latin America. Reply in under 120 words.";
  const context = sources.map((s, i) => `[${i + 1}] ${s.title}: ${s.snippet}`).join("\n\n");
  const noSources = "No sources were found. Answer from your own knowledge, say clearly that it is unverified, and say so if you do not know the person or topic.";
  const prompt = `Question (answer in ${lang}): ${question}\n\n${context ? `Sources:\n${context}` : noSources}`;

  return Promise.all(
    PROVIDERS.map(async (provider): Promise<Draft> => {
      const startedAt = Date.now();
      const base = { provider: provider.id, providerLabel: provider.label, model: provider.model, agrees: [], differs: [] };
      const key = process.env[provider.envKey];
      try {
        if (!key) throw new Error("not_configured");
        const text = await provider.call(key, system, prompt, signal);
        if (!text) throw new Error("empty");
        return { ...base, text, summary: text.slice(0, 400), latencyMs: Date.now() - startedAt, status: "ok" };
      } catch (error) {
        console.warn("naat_provider_failed", provider.id, error instanceof Error ? error.message : "unknown");
        return { ...base, text: "", summary: "", latencyMs: Date.now() - startedAt, status: "unavailable" };
      }
    }),
  );
}
