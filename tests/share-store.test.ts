import { describe, expect, test } from "bun:test";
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
});
