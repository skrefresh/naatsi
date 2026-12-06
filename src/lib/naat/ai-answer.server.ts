import type { AgreementLevel, NaatSource, QueryLanguage, SynthesisTier } from "./types";
import { ANSWER_LANGUAGE, NAAT_SYSTEM_PROMPT } from "./answer-policy";
import { completeWithFallback } from "./providers.server";

export type GeneratedAnswer = {
  headline: string;
  paragraphs: string[];
  keyPoints: string[];
  highlight?: string;
  agreementLevel: AgreementLevel;
  summary: string;
};

function cleanLine(value: string) {
  return value.replace(/^[-*•\s]+/, "").trim();
}

function readField(text: string, label: string) {
  const match = text.match(new RegExp(`^${label}:\\s*(.+)$`, "im"));
  return match?.[1]?.trim() ?? "";
}

function readList(text: string, label: string) {
  const match = text.match(new RegExp(`<${label}>([\\s\\S]*?)<\\/${label}>`, "i"));
  return (match?.[1] ?? "").split("\n").map(cleanLine).filter(Boolean).slice(0, 4);
}

function plainLines(text: string) {
  return text
    .replace(/```[a-z]*\n?/gi, "")
    .replace(/```/g, "")
    .replace(/^HEADLINE:.*$/gim, "")
    .replace(/<\/?(?:PARAGRAPHS|KEY_POINTS)>/gi, "")
    .replace(/^(?:AGREEMENT|HIGHLIGHT):.*$/gim, "")
    .split("\n")
    .map(cleanLine)
    .filter((line) => line.length > 0);
}

export function parseAnswer(text: string, language: QueryLanguage): GeneratedAnswer {
  const cleaned = text
    .replace(/```[a-z]*\n?/gi, "")
    .replace(/```/g, "")
    .trim();
  const headline = readField(cleaned, "HEADLINE");
  const paragraphs = readList(cleaned, "PARAGRAPHS");
  const keyPoints = readList(cleaned, "KEY_POINTS");
  const highlight = readField(cleaned, "HIGHLIGHT");
  const level = readField(cleaned, "AGREEMENT").toLowerCase();
  const agreementLevel: AgreementLevel =
    level === "high" || level === "divergent" ? level : "partial";
  const summary =
    language === "es"
      ? "NAAT sintetizó la evidencia disponible y vinculó la respuesta a las fuentes mostradas."
      : "NAAT synthesized the available evidence and grounded the answer in the sources shown.";

  if (headline && paragraphs.length > 0 && keyPoints.length > 0) {
    return {
      headline,
      paragraphs,
      keyPoints,
      ...(highlight ? { highlight } : {}),
      agreementLevel,
      summary,
    };
  }

  const usable = plainLines(cleaned);
  const first = usable[0];
  if (!first) throw new Error("ai_invalid_answer");
  const body = usable.filter((line) => line.length > 40);
  const sentences = body.length > 0 ? body : usable;
  return {
    headline: (headline || first).slice(0, 220),
    paragraphs: (paragraphs.length > 0 ? paragraphs : sentences.slice(0, 2)).slice(0, 3),
    keyPoints: (keyPoints.length > 0 ? keyPoints : sentences.slice(0, 3)).slice(0, 4),
    ...(highlight ? { highlight } : {}),
    agreementLevel,
    summary,
  };
}

function sourceContext(sources: NaatSource[]) {
  return sources
    .map(
      (source, index) =>
        `[${index + 1}] ${source.title}\nURL: ${source.url}\nExtracto: ${source.snippet}`,
    )
    .join("\n\n");
}

export async function generateGroundedAnswer(
  question: string,
  language: QueryLanguage,
  sources: NaatSource[],
  drafts: Array<{ label: string; text: string }> = [],
  options: { tier?: SynthesisTier; signal?: AbortSignal } = {},
): Promise<{ answer: GeneratedAnswer; latencyMs: number; model: string; providerId: string }> {
  const startedAt = Date.now();
  const tier = options.tier ?? "strong";
  const draftContext = drafts.length
    ? `\n\nBorradores independientes de otros modelos (contrástalos con las fuentes; da más peso a lo que la mayoría sostiene y las fuentes apoyan, menciona los desacuerdos claros y fija AGREEMENT según cuántos coinciden):\n${drafts.map((draft) => `--- ${draft.label} ---\n${draft.text}`).join("\n\n")}`
    : "";
  const prompt = `Responde esta pregunta en español:\n${question}\n\n${sources.length ? `Fuentes disponibles:\n${sourceContext(sources)}` : "No hay fuentes. Apóyate en los borradores y en tu conocimiento, no uses citas entre corchetes, di con claridad que la respuesta no está verificada y señala si el tema es desconocido o ambiguo."}${draftContext}\n\nDevuelve exactamente este formato, sin bloques de código:\nHEADLINE: una frase directa\n<PARAGRAPHS>\n- 1 o 2 párrafos breves, con citas [1] si hay fuentes\n</PARAGRAPHS>\n<KEY_POINTS>\n- 2 a 4 puntos concretos, con citas si hay fuentes\n</KEY_POINTS>\nHIGHLIGHT: una advertencia breve o una nota de confianza\nAGREEMENT: high, partial o divergent`;

  const generated = await completeWithFallback({
    tier,
    ...(options.signal ? { signal: options.signal } : {}),
    maxTokens: tier === "fast" ? 1000 : 1600,
    messages: [
      { role: "system", content: NAAT_SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    accept: (text) => {
      parseAnswer(text, ANSWER_LANGUAGE);
    },
  });

  return {
    answer: parseAnswer(generated.text, ANSWER_LANGUAGE),
    latencyMs: Date.now() - startedAt,
    model: generated.model,
    providerId: generated.providerId,
  };
}
