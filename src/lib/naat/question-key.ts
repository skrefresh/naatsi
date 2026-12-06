/** Fold accents, case and punctuation so near-identical Spanish questions share a cache entry. */
export function questionKey(question: string, previous?: string) {
  const norm = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[¿?¡!.,;:()"'`´]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const current = norm(question);
  const prior = previous ? norm(previous) : "";
  return prior ? `${prior}|${current}` : current;
}

export function headstartMs(task: "simple" | "research" | "chat", tier: "fast" | "strong") {
  if (task === "simple" || tier === "fast") return 500;
  if (task === "chat") return 700;
  return 900;
}
