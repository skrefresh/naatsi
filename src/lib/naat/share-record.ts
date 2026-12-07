import type { Json } from "@/integrations/supabase/types";
import type { NaatAnswer, NaatPerspective, NaatSource } from "./types";
import { createShareId, isShareId, loadShare, saveShare } from "./share-store";

const MARK = "<!-- naat:";

export type ShareRow = {
  id: string;
  question: string;
  answer_markdown: string;
  sources: NaatSource[];
  perspectives: NaatPerspective[];
  created_at?: string;
  user_id: string | null;
};

export function toShareRow(
  answer: NaatAnswer,
  userId: string | null,
  id = createShareId(),
): ShareRow {
  if (!isShareId(id)) throw new Error("bad_share");
  const meta = {
    agreementLevel: answer.agreementLevel,
    keyPoints: answer.keyPoints,
    language: answer.language,
    highlight: answer.highlight ?? null,
    plan: answer.plan,
    metadata: answer.metadata,
    answerId: answer.id,
  };
  return {
    id,
    question: answer.question,
    answer_markdown: `${answer.headline}\n\n${answer.paragraphs.join("\n\n")}\n\n${MARK}${JSON.stringify(meta)} -->`,
    sources: answer.sources,
    perspectives: answer.perspectives,
    user_id: userId,
  };
}

function asSources(value: unknown): NaatSource[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is NaatSource => {
    if (!item || typeof item !== "object") return false;
    const source = item as NaatSource;
    return typeof source.url === "string" && typeof source.domain === "string";
  });
}

function asPerspectives(value: unknown): NaatPerspective[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is NaatPerspective => {
    if (!item || typeof item !== "object") return false;
    const perspective = item as NaatPerspective;
    return typeof perspective.provider === "string" && typeof perspective.summary === "string";
  });
}

export function fromShareRow(row: ShareRow): NaatAnswer {
  const marker = row.answer_markdown.lastIndexOf(MARK);
  const prose = (marker >= 0 ? row.answer_markdown.slice(0, marker) : row.answer_markdown).trim();
  const [headline, ...rest] = prose.split(/\n\n+/);
  let meta: Partial<NaatAnswer> & { answerId?: string } = {};
  if (marker >= 0) {
    const raw = row.answer_markdown.slice(marker + MARK.length).replace(/-->\s*$/, "");
    try {
      meta = JSON.parse(raw) as typeof meta;
    } catch {
      meta = {};
    }
  }
  const language = meta.language === "en" ? "en" : "es";
  return {
    id: meta.answerId || row.id,
    question: row.question,
    language,
    headline: headline || row.question,
    paragraphs: rest.filter(Boolean),
    keyPoints: Array.isArray(meta.keyPoints)
      ? meta.keyPoints.filter((item) => typeof item === "string")
      : [],
    ...(typeof meta.highlight === "string" ? { highlight: meta.highlight } : {}),
    agreementLevel:
      meta.agreementLevel === "high" || meta.agreementLevel === "divergent"
        ? meta.agreementLevel
        : "partial",
    sources: asSources(row.sources),
    perspectives: asPerspectives(row.perspectives),
    plan: meta.plan ?? {
      language,
      category: "general",
      freshness: "low",
      complexity: "simple",
      task: "simple",
      synthesisTier: "fast",
      perspectiveCount: 0,
      aiProviders: [],
      searchProvider: "wikipedia",
      maxSources: 4,
    },
    metadata: meta.metadata ?? {
      demoMode: false,
      latencyMs: 0,
      estimatedCostUsd: 0,
      createdAt: row.created_at ?? new Date(0).toISOString(),
      providerErrors: [],
    },
  };
}

export function shareInsert(row: ShareRow) {
  return {
    id: row.id,
    question: row.question,
    answer_markdown: row.answer_markdown,
    sources: row.sources as unknown as Json,
    perspectives: row.perspectives as unknown as Json,
    user_id: row.user_id,
  };
}

/** Writes to Supabase when `insert` succeeds, and to process memory when it does not. */
export async function persistShare(
  answer: NaatAnswer,
  userId: string | null,
  insert: (row: ShareRow) => Promise<void>,
): Promise<{ id: string; stored: "database" | "memory" }> {
  const row = toShareRow(answer, userId);
  try {
    await insert(row);
    saveShare(answer, row.id);
    return { id: row.id, stored: "database" };
  } catch {
    return { id: saveShare(answer), stored: "memory" };
  }
}

/** Reads Supabase first. A missing database falls back to the in-process copy. */
export async function recallShare(
  id: string,
  load: (id: string) => Promise<ShareRow | null>,
): Promise<NaatAnswer | null> {
  if (!isShareId(id)) return null;
  try {
    const row = await load(id);
    if (row) return fromShareRow(row);
  } catch {
    return loadShare(id) ?? null;
  }
  return loadShare(id) ?? null;
}
