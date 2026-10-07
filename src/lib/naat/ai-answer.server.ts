import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import type { AgreementLevel, NaatSource, QueryLanguage } from "./types";
import { createLovableAiGatewayRunIdFetch } from "./run-id.server";

const MODEL = "openai/gpt-6-astra";
const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1";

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
  return (match?.[1] ?? "")
    .split("\n")
    .map(cleanLine)
    .filter(Boolean)
    .slice(0, 4);
}

function parseAnswer(text: string, language: QueryLanguage): GeneratedAnswer {
  const headline = readField(text, "HEADLINE");
  const paragraphs = readList(text, "PARAGRAPHS");
  const keyPoints = readList(text, "KEY_POINTS");
  const highlight = readField(text, "HIGHLIGHT");
  const level = readField(text, "AGREEMENT").toLowerCase();

  if (!headline || paragraphs.length === 0 || keyPoints.length === 0) {
    throw new Error("ai_invalid_answer");
  }

  return {
    headline,
    paragraphs,
    keyPoints,
    ...(highlight ? { highlight } : {}),
    agreementLevel: level === "high" || level === "divergent" ? level : "partial",
    summary:
      language === "es"
        ? "Lovable AI sintetizó la evidencia recuperada y vinculó la respuesta a las fuentes mostradas."
        : "Lovable AI synthesized the retrieved evidence and grounded the answer in the sources shown.",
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
): Promise<{ answer: GeneratedAnswer; latencyMs: number; model: string }> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("ai_not_configured");

  const startedAt = Date.now();
  const runIdFetch = createLovableAiGatewayRunIdFetch();
  const openai = createOpenAI({
    baseURL: GATEWAY_URL,
    apiKey,
    headers: {
      "Lovable-API-Key": apiKey,
      "X-Lovable-AIG-SDK": "vercel-ai-sdk",
    },
    fetch: runIdFetch.fetch,
  });

  const outputLanguage = language === "es" ? "Spanish" : "English";
  const draftContext = drafts.length
    ? `\n\nIndependent drafts from other AI models (cross-check them against the sources; act as a democratic consensus: give most weight to claims that the majority of models agree on and the sources support, mention clear disagreements, and set AGREEMENT by how many models agree):\n${drafts.map((d) => `--- ${d.label} ---\n${d.text}`).join("\n\n")}`
    : "";
  const result = streamText({
    model: openai.responses(MODEL),
    system:
      "You are Naat, a careful research assistant and final judge of a consensus of several AI models. Your audience is in Mexico first and Latin America second: prefer Mexican sources, data and context, then Latin American ones, and do not simply translate a US or European answer. Answer from the supplied excerpts when any are given. Never invent facts, sources, URLs, dates, or quotations. If evidence is incomplete or conflicting, say so plainly. Keep the answer concise and decision-useful. Source links are rendered separately, so refer to evidence with bracket citations like [1] and [2]. Follow the requested tagged format exactly and do not add markdown fences.",
    prompt: `Answer this visitor question in ${outputLanguage}:\n${question}\n\n${sources.length ? `Available sources:\n${sourceContext(sources)}` : "No sources were found. Rely on the drafts and your own knowledge, use no bracket citations, state plainly that the answer is unverified, and say if the subject is unknown or ambiguous."}${draftContext}\n\nReturn exactly:\nHEADLINE: one direct sentence\n<PARAGRAPHS>\n- 1 to 2 short paragraphs, each with bracket citations\n</PARAGRAPHS>\n<KEY_POINTS>\n- 2 to 4 concise evidence points, each with citations\n</KEY_POINTS>\nHIGHLIGHT: one short caveat or confidence note\nAGREEMENT: high, partial, or divergent`,
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });

  const text = await result.text;
  return {
    answer: parseAnswer(text, language),
    latencyMs: Date.now() - startedAt,
    model: MODEL,
  };
}