// In-memory health for the answer providers. A 429 or a run of errors cools a
// provider down so the next question skips it. The map lives in the server
// process and resets on restart, which is enough for free-tier rate limits.

export type ProviderFailureStatus = number | undefined;

type Health = {
  cooldownUntil: number;
  consecutiveFailures: number;
};

const health = new Map<string, Health>();

const MAX_COOLDOWN_MS = 10 * 60_000;

function baseCooldownMs(status: ProviderFailureStatus) {
  if (status === 429) return 45_000;
  if (status === 401) return 15 * 60_000;
  if (status === 403) return 5 * 60_000;
  if (status === 402) return 10 * 60_000;
  if (status === 408) return 20_000;
  return 15_000;
}

export function resetProviderHealth() {
  health.clear();
}

export function isCoolingDown(id: string, now = Date.now()) {
  const entry = health.get(id);
  return !!entry && entry.cooldownUntil > now;
}

export function cooldownRemaining(id: string, now = Date.now()) {
  const entry = health.get(id);
  if (!entry) return 0;
  return Math.max(0, entry.cooldownUntil - now);
}

export function markSuccess(id: string) {
  health.delete(id);
}

export function markFailure(id: string, status?: number, now = Date.now(), retryAfterMs?: number) {
  const previous = health.get(id);
  const consecutiveFailures = (previous?.consecutiveFailures ?? 0) + 1;
  const scaled = Math.min(baseCooldownMs(status) * consecutiveFailures, MAX_COOLDOWN_MS);
  const requested = retryAfterMs != null && retryAfterMs > 0 ? retryAfterMs : 0;
  const cooldown = Math.min(Math.max(scaled, requested), MAX_COOLDOWN_MS);
  health.set(id, { cooldownUntil: now + cooldown, consecutiveFailures });
}

export class NaatProviderError extends Error {
  readonly code: "no_providers" | "all_failed";

  constructor(code: "no_providers" | "all_failed", message: string) {
    super(message);
    this.name = "NaatProviderError";
    this.code = code;
  }
}

export class ProviderHttpError extends Error {
  readonly status: number;
  readonly retryAfterMs?: number;

  constructor(status: number, retryAfterMs?: number) {
    super(`provider_http_${status}`);
    this.name = "ProviderHttpError";
    this.status = status;
    if (retryAfterMs != null) this.retryAfterMs = retryAfterMs;
  }
}
