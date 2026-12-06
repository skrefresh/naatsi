import { createMemoryCache } from "./memory-cache";
import type { NaatAnswer, NaatSource } from "./types";

export const answerCache = createMemoryCache<NaatAnswer>({ max: 80, ttlMs: 15 * 60_000 });

export const searchCache = createMemoryCache<{
  sources: NaatSource[];
  providerErrors: string[];
}>({
  max: 200,
  ttlMs: 30 * 60_000,
});
