import { createMemoryCache } from "./memory-cache";
import type { NaatAnswer } from "./types";

const shares = createMemoryCache<NaatAnswer>({ max: 300, ttlMs: 7 * 24 * 60 * 60 * 1000 });

export function createShareId() {
  const bytes = crypto.getRandomValues(new Uint8Array(9));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function isShareId(id: string) {
  return /^[a-f0-9]{18}$/.test(id);
}

export function saveShare(answer: NaatAnswer, id = createShareId()) {
  if (!isShareId(id)) throw new Error("bad_share");
  shares.set(id, answer);
  return id;
}

export function loadShare(id: string) {
  if (!isShareId(id)) return undefined;
  return shares.get(id);
}

export function clearShares() {
  shares.clear();
}
