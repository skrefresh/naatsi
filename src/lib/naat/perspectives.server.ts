import type { NaatPerspective, NaatSource, QueryLanguage, QueryPlan } from "./types";
import { NAAT_SYSTEM_PROMPT, PERSPECTIVE_TIMEOUT_MS } from "./answer-policy";
import { candidatesFor, completeWithProvider, streamWithProvider } from "./providers.server";

// Independent drafts for the cross-check. Each provider answers from the same
// sources. The synthesizer is not one of them. A failure is "unavailable" and
// never blocks the final answer.

export type Draft = NaatPerspective & { text: string };

export async function collectPerspectives(
  question: string,
  _language: QueryLanguage,
  sources: NaatSource[],
  signal?: AbortSignal,
  plan?: Pick<QueryPlan, "perspectiveCount" | "synthesisTier">,
  onDelta?: (providerId: string, label: string, delta: string) => void,
): Promise<Draft[]> {
  const limit = plan?.perspectiveCount ?? 0;
  if (limit <= 0) return [];

  const synthesizer = plan ? candidatesFor(plan.synthesisTier)[0] : undefined;
  const selected = candidatesFor("perspective")
    .filter((provider) => provider.id !== synthesizer?.id)
    .slice(0, limit);
  if (selected.length === 0) return [];

  const system = `${NAAT_SYSTEM_PROMPT}

Eres una de varias inteligencias que responden por separado, antes de una síntesis final. Basa la respuesta en los extractos cuando existan. No inventes datos. Toma primero la perspectiva de México y después la de América Latina. Responde en menos de 120 palabras.`;
  const context = sources
    .map((source, index) => `[${index + 1}] ${source.title}: ${source.snippet}`)
    .join("\n\n");
  const noSources =
    "No hay fuentes. Responde con tu propio conocimiento, di con claridad que no está verificado y admite si no conoces el tema.";
  const prompt = `Pregunta: ${question}\n\n${context ? `Fuentes:\n${context}` : noSources}`;
  const messages = [
    { role: "system" as const, content: system },
    { role: "user" as const, content: prompt },
  ];

  return Promise.all(
    selected.map(async (provider): Promise<Draft> => {
      const startedAt = Date.now();
      const base = {
        provider: provider.id,
        providerLabel: provider.label,
        model: provider.models.fast[0]?.id ?? provider.id,
        agrees: [] as string[],
        differs: [] as string[],
      };
      try {
        const result = onDelta
          ? await streamWithProvider(provider, messages, {
              timeoutMs: PERSPECTIVE_TIMEOUT_MS,
              ...(signal ? { signal } : {}),
              onDelta: (delta) => onDelta(provider.id, provider.label, delta),
            })
          : await completeWithProvider(provider, messages, {
              timeoutMs: PERSPECTIVE_TIMEOUT_MS,
              ...(signal ? { signal } : {}),
            });
        return {
          ...base,
          model: result.model,
          text: result.text,
          summary: result.text.slice(0, 400),
          latencyMs: Date.now() - startedAt,
          status: "ok",
        };
      } catch (error) {
        if (signal?.aborted) throw error;
        return {
          ...base,
          text: "",
          summary: "",
          latencyMs: Date.now() - startedAt,
          status: "unavailable",
        };
      }
    }),
  );
}
