import { parseAnswer } from "./ai-answer.server";
import { NAAT_SYSTEM_PROMPT, NO_PROVIDERS_MESSAGE, PROVIDERS_BUSY_MESSAGE } from "./answer-policy";
import { answerCache } from "./answer-store";
import { headstartMs, questionKey } from "./question-key";
import { collectPerspectives } from "./perspectives.server";
import { NaatProviderError } from "./provider-health";
import { streamWithFallback } from "./providers.server";
import { retrieveSources } from "./pipeline.server";
import { planQuery } from "./router";
import { logNaatTiming } from "./timing";
import type { NaatAnswer, NaatSource } from "./types";

type Send = (event: string, data: unknown) => void;

function prosePrompt(question: string, sources: NaatSource[]) {
  const context = sources
    .map(
      (source, index) =>
        `[${index + 1}] ${source.title}\nURL: ${source.url}\nExtracto: ${source.snippet}`,
    )
    .join("\n\n");
  return `Pregunta: ${question}

${sources.length ? `Fuentes:\n${context}` : "No hay fuentes todavía. Responde con lo que sepas, di que no está verificado y no uses citas entre corchetes."}

Escribe en español, en este orden, sin títulos de sección ni bloques de código:
1. Una frase que responda directo.
2. Uno o dos párrafos breves. Si hay fuentes, cita así: [1].
3. Dos a cuatro líneas que empiecen con "• ".
4. Una última línea exacta: AGREEMENT: high, AGREEMENT: partial o AGREEMENT: divergent.`;
}

function raced<T>(promise: Promise<T>, ms: number) {
  return new Promise<T | undefined>((resolve) => {
    const timer = setTimeout(() => resolve(undefined), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(undefined);
      },
    );
  });
}

export function createAskStream(
  question: string,
  previousQuestion: string | undefined,
  signal: AbortSignal,
) {
  const encoder = new TextEncoder();
  let chain = Promise.resolve();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const send: Send = (event, data) => {
        chain = chain.then(() => {
          try {
            controller.enqueue(
              encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
            );
          } catch {
            // The client closed the stream.
          }
        });
      };
      const startedAt = Date.now();
      let searchMs = 0;
      let ttftMs = 0;
      try {
        const displayQuestion = question;
        const cacheKey = questionKey(displayQuestion, previousQuestion);
        const cached = answerCache.get(cacheKey);
        if (cached) {
          send("sources", { sources: cached.sources });
          send("done", {
            ...cached,
            id: crypto.randomUUID(),
            metadata: { ...cached.metadata, cached: true, latencyMs: 1, ttftMs: 0 },
          });
          logNaatTiming({
            task: cached.plan.task,
            cached: true,
            ttftMs: 0,
            searchMs: 0,
            synthesisMs: 0,
            totalMs: 1,
          });
          return;
        }
        const plan = planQuery(displayQuestion, "search");
        const researchQuestion = previousQuestion
          ? `Pregunta anterior, como contexto: ${previousQuestion}\nPregunta de seguimiento: ${question}`
          : question;
        const searchStarted = Date.now();
        const searchPromise = retrieveSources(researchQuestion, plan, signal)
          .then((result) => {
            searchMs = Date.now() - searchStarted;
            return result;
          })
          .catch(() => ({ sources: [] as NaatSource[], providerErrors: ["search_fallback"] }));
        const early = await raced(searchPromise, headstartMs(plan.task, plan.synthesisTier));
        const initial = early ?? { sources: [] as NaatSource[], providerErrors: [] as string[] };
        if (early) send("sources", { sources: early.sources });
        else {
          void searchPromise.then((result) => send("sources", { sources: result.sources }));
        }
        const draftsPromise =
          plan.perspectiveCount > 0
            ? collectPerspectives(
                researchQuestion,
                plan.language,
                initial.sources,
                signal,
                plan,
                (provider, label, delta) => send("perspective", { provider, label, delta }),
              )
            : Promise.resolve([]);
        let text = "";
        const synthesisStarted = Date.now();
        const generated = await streamWithFallback({
          tier: plan.synthesisTier,
          signal,
          maxTokens: plan.synthesisTier === "fast" ? 900 : 1400,
          messages: [
            { role: "system", content: NAAT_SYSTEM_PROMPT },
            { role: "user", content: prosePrompt(researchQuestion, initial.sources) },
          ],
          onDelta: (delta) => {
            if (!ttftMs) ttftMs = Date.now() - startedAt;
            text += delta;
            send("token", { delta });
          },
        });
        const synthesisMs = Date.now() - synthesisStarted;
        const [searchResult, drafts] = await Promise.all([
          searchPromise,
          draftsPromise.catch(() => []),
        ]);
        const visible = text.replace(/\n?AGREEMENT:\s*(high|partial|divergent)\s*$/i, "").trim();
        const answerBody = parseAnswer(visible || generated.text, plan.language);
        const level = generated.text
          .match(/AGREEMENT:\s*(high|partial|divergent)/i)?.[1]
          ?.toLowerCase();
        if (level === "high" || level === "partial" || level === "divergent") {
          answerBody.agreementLevel = level;
        }
        const okDrafts = drafts.filter((draft) => draft.status === "ok");
        for (const draft of drafts) {
          send("perspective", {
            provider: draft.provider,
            label: draft.providerLabel,
            text: draft.text,
            done: true,
          });
        }
        const answer: NaatAnswer = {
          id: crypto.randomUUID(),
          question: displayQuestion,
          language: plan.language,
          headline: answerBody.headline,
          paragraphs: answerBody.paragraphs,
          keyPoints: answerBody.keyPoints,
          ...(answerBody.highlight ? { highlight: answerBody.highlight } : {}),
          agreementLevel: answerBody.agreementLevel,
          sources: searchResult.sources.length ? searchResult.sources : initial.sources,
          perspectives: drafts.map(({ text: _text, ...perspective }) => perspective),
          plan: {
            ...plan,
            aiProviders: [
              ...new Set([generated.providerId, ...okDrafts.map((draft) => draft.provider)]),
            ],
            searchProvider: (searchResult.sources[0] ?? initial.sources[0])?.id.startsWith("web-")
              ? "google-mx"
              : (searchResult.sources[0] ?? initial.sources[0])?.id.startsWith("brave")
                ? "brave"
                : (searchResult.sources[0] ?? initial.sources[0])?.id.startsWith("ddg")
                  ? "duckduckgo"
                  : "wikipedia",
          },
          metadata: {
            demoMode: false,
            latencyMs: Date.now() - startedAt,
            estimatedCostUsd: 0,
            createdAt: new Date().toISOString(),
            providerErrors: searchResult.providerErrors,
            ttftMs,
            searchMs,
            cached: false,
          },
        };
        answerCache.set(cacheKey, answer);
        send("done", answer);
        logNaatTiming({
          task: plan.task,
          cached: false,
          ttftMs,
          searchMs,
          synthesisMs,
          totalMs: Date.now() - startedAt,
        });
      } catch (error) {
        if (signal.aborted) return;
        const message =
          error instanceof NaatProviderError
            ? error.message
            : error instanceof Error && error.message === NO_PROVIDERS_MESSAGE
              ? error.message
              : PROVIDERS_BUSY_MESSAGE;
        send("error", { message });
        logNaatTiming({
          task: "error",
          cached: false,
          ttftMs,
          searchMs,
          synthesisMs: 0,
          totalMs: Date.now() - startedAt,
        });
      } finally {
        await chain;
        try {
          controller.close();
        } catch {
          // Already closed.
        }
      }
    },
  });
}
