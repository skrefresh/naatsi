import type {
  AnswerTask,
  Complexity,
  Freshness,
  QueryCategory,
  QueryLanguage,
  QueryPlan,
  SynthesisTier,
} from "./types";
import { ANSWER_LANGUAGE } from "./answer-policy";
import { preferredProviderOrder } from "./provider-catalog";

// The query router decides how much work a question deserves.
// Simple facts use one fast model. Research fans out to several models.
// Chat stays on the fastest model unless the question itself is complex.

const SPANISH_HINTS = [
  "qué",
  "que",
  "cuál",
  "cual",
  "cómo",
  "como",
  "por qué",
  "dónde",
  "donde",
  "cuánto",
  "cuanto",
  "quién",
  "mejor",
  "compara",
  "explícame",
  "para",
  "del",
  "los",
  "las",
];

const CATEGORY_HINTS: Array<{ category: QueryCategory; words: string[] }> = [
  {
    category: "news",
    words: ["hoy", "ahora", "última", "ultimas", "noticias", "news", "today", "pasando"],
  },
  {
    category: "comparison",
    words: ["compara", "compare", "versus", " vs ", "mejor que", "diferencia"],
  },
  {
    category: "recommendation",
    words: ["recomienda", "recommend", "mejor", "best", "debería", "should i"],
  },
  {
    category: "travel",
    words: ["viajar", "travel", "vuelo", "hotel", "visa", "turismo", "jubilarse", "retire"],
  },
  {
    category: "business",
    words: ["economía", "economy", "mercado", "market", "inversión", "negocio", "petróleo"],
  },
  {
    category: "technology",
    words: ["inteligencia artificial", "ai ", "software", "tecnología", "código", "modelo"],
  },
  { category: "shopping", words: ["precio", "price", "comprar", "buy", "costo", "cost"] },
  {
    category: "research",
    words: ["estudio", "study", "investigación", "research", "evidencia", "científico"],
  },
];

export function detectLanguage(question: string): QueryLanguage {
  const lower = ` ${question.toLowerCase()} `;
  if (/[áéíóúñ¿¡]/.test(lower)) return "es";
  const hits = SPANISH_HINTS.filter((word) => lower.includes(` ${word} `)).length;
  return hits >= 1 ? "es" : "en";
}

export function detectCategory(question: string): QueryCategory {
  const lower = ` ${question.toLowerCase()} `;
  for (const entry of CATEGORY_HINTS) {
    if (entry.words.some((word) => lower.includes(word))) return entry.category;
  }
  return "general";
}

export function detectFreshness(question: string, category: QueryCategory): Freshness {
  const lower = question.toLowerCase();
  if (category === "news" || /(hoy|ahora|2026|último|latest|today|this week)/.test(lower))
    return "high";
  if (category === "business" || category === "shopping") return "medium";
  return "low";
}

export function detectComplexity(question: string, category: QueryCategory): Complexity {
  const words = question.trim().split(/\s+/).length;
  if (category === "comparison" || category === "research" || words > 18) return "complex";
  if (words > 8 || category === "recommendation" || category === "news") return "medium";
  return "simple";
}

export function classifyTask(question: string, mode: "search" | "chat" = "search"): AnswerTask {
  if (mode === "chat") return "chat";
  const category = detectCategory(question);
  const complexity = detectComplexity(question, category);
  if (
    complexity === "simple" &&
    category !== "news" &&
    category !== "research" &&
    category !== "comparison"
  ) {
    return "simple";
  }
  return "research";
}

export function perspectiveCountFor(task: AnswerTask, complexity: Complexity) {
  if (task === "simple") return 0;
  if (task === "chat") return complexity === "complex" ? 2 : complexity === "medium" ? 1 : 0;
  return complexity === "complex" ? 3 : 2;
}

export function synthesisTierFor(task: AnswerTask, complexity: Complexity): SynthesisTier {
  if (task === "simple") return "fast";
  if (task === "chat" && complexity === "simple") return "fast";
  return "strong";
}

export function planQuery(question: string, mode: "search" | "chat" = "search"): QueryPlan {
  const language = ANSWER_LANGUAGE;
  const category = detectCategory(question);
  const freshness = detectFreshness(question, category);
  const complexity = detectComplexity(question, category);
  const task = classifyTask(question, mode);
  const perspectiveCount = perspectiveCountFor(task, complexity);
  const synthesisTier = synthesisTierFor(task, complexity);
  const maxSources = complexity === "complex" ? 6 : complexity === "medium" ? 5 : 4;

  return {
    language,
    category,
    freshness,
    complexity,
    task,
    synthesisTier,
    perspectiveCount,
    aiProviders: preferredProviderOrder("perspective").slice(0, perspectiveCount),
    searchProvider: "regional",
    maxSources,
  };
}
