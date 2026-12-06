export type NaatTiming = {
  task: string;
  cached: boolean;
  ttftMs: number;
  searchMs: number;
  synthesisMs: number;
  totalMs: number;
};

export function logNaatTiming(timing: NaatTiming) {
  console.info(JSON.stringify({ event: "naat_timing", ...timing }));
}
