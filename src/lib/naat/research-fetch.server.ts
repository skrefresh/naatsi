export function researchFetch(input: string | URL, init: RequestInit, timeoutMs: number, signal?: AbortSignal) {
  const deadline = AbortSignal.timeout(timeoutMs);
  return fetch(input, { ...init, signal: signal ? AbortSignal.any([deadline, signal]) : deadline });
}