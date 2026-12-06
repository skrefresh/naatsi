import { describe, expect, test } from "bun:test";
import { createMemoryCache } from "../src/lib/naat/memory-cache";
import { headstartMs, questionKey } from "../src/lib/naat/question-key";
import { planQuery } from "../src/lib/naat/router";

describe("answer cache key", () => {
  test("treats accent, case and punctuation variants as the same Spanish question", () => {
    expect(questionKey("¿Qué es el SAT?")).toBe(questionKey("que es el sat"));
    expect(questionKey("  Inflación   en México ")).toBe(questionKey("inflacion en mexico"));
  });

  test("keeps a follow-up distinct from the original question", () => {
    expect(questionKey("¿Y en 2026?", "qué es el SAT")).not.toBe(questionKey("¿Y en 2026?"));
  });
});

describe("memory cache", () => {
  test("expires entries and evicts the oldest when it is full", () => {
    const cache = createMemoryCache<string>({ max: 2, ttlMs: 1_000 });
    cache.set("a", "uno", 0);
    cache.set("b", "dos", 0);
    cache.set("c", "tres", 0);
    expect(cache.get("a", 10)).toBeUndefined();
    expect(cache.get("b", 10)).toBe("dos");
    expect(cache.get("c", 500)).toBe("tres");
    expect(cache.get("b", 1_001)).toBeUndefined();
  });
});

describe("fast path", () => {
  test("a simple question skips the multi-model fan-out and starts sooner", () => {
    const plan = planQuery("¿Qué es el SAT?");
    expect(plan.task).toBe("simple");
    expect(plan.perspectiveCount).toBe(0);
    expect(headstartMs(plan.task, plan.synthesisTier)).toBe(500);
    const research = planQuery("Compara el IVA de México con el de Chile");
    expect(research.perspectiveCount).toBeGreaterThan(0);
    expect(headstartMs(research.task, research.synthesisTier)).toBeGreaterThan(500);
  });
});
