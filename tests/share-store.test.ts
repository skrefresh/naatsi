import { describe, expect, test } from "bun:test";
import { fromShareRow, persistShare, recallShare, toShareRow } from "../src/lib/naat/share-record";
import {
  clearShares,
  createShareId,
  isShareId,
  loadShare,
  saveShare,
} from "../src/lib/naat/share-store";
import type { NaatAnswer } from "../src/lib/naat/types";

const sample = {
  id: "a",
  question: "¿Qué es el SAT?",
  language: "es",
  headline: "El SAT recauda impuestos.",
  paragraphs: ["Texto."],
  keyPoints: ["Punto."],
  agreementLevel: "high",
  sources: [],
  perspectives: [],
  plan: {
    language: "es",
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
  metadata: {
    demoMode: false,
    latencyMs: 1,
    estimatedCostUsd: 0,
    createdAt: new Date().toISOString(),
    providerErrors: [],
  },
} satisfies NaatAnswer;

describe("public share links", () => {
  test("stores an answer behind an opaque id", () => {
    clearShares();
    const id = saveShare(sample);
    expect(isShareId(id)).toBe(true);
    expect(loadShare(id)?.headline).toBe(sample.headline);
    expect(loadShare("nope")).toBeUndefined();
    expect(createShareId()).toHaveLength(18);
  });

  test("round-trips a share row without dropping sources or the prose", () => {
    const row = toShareRow(sample, null);
    const restored = fromShareRow(row);
    expect(restored.headline).toBe(sample.headline);
    expect(restored.paragraphs).toEqual(sample.paragraphs);
    expect(restored.question).toBe(sample.question);
    expect(restored.agreementLevel).toBe("high");
    expect(restored.sources).toEqual([]);
  });

  test("keeps the link in memory when the database insert fails", async () => {
    clearShares();
    const saved = await persistShare(sample, null, async () => {
      throw new Error("database unavailable");
    });
    expect(saved.stored).toBe("memory");
    expect(loadShare(saved.id)?.question).toBe(sample.question);
    const recalled = await recallShare(saved.id, async () => {
      throw new Error("database unavailable");
    });
    expect(recalled?.headline).toBe(sample.headline);
  });

  test("reads the database row when it is available", async () => {
    clearShares();
    const row = toShareRow(sample, null);
    const saved = await persistShare(
      { ...sample, headline: "Desde la base." },
      "user-1",
      async (next) => {
        Object.assign(row, next);
      },
    );
    expect(saved.stored).toBe("database");
    expect(row.user_id).toBe("user-1");
    const recalled = await recallShare(saved.id, async () => row);
    expect(recalled?.headline).toBe("Desde la base.");
    expect(recalled?.sources).toEqual([]);
    expect(await recallShare("not-a-slug", async () => row)).toBeNull();
  });
});
