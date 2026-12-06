// Shared, client-safe contracts for the NAAT search pipeline.
// Providers are swapped behind these shapes, so the UI never changes when a
// real search or AI provider replaces the demo one.

export type QueryLanguage = "es" | "en";

export type QueryCategory =
  | "general"
  | "news"
  | "research"
  | "comparison"
  | "recommendation"
  | "technology"
  | "business"
  | "travel"
  | "shopping"
  | "other";

export type Freshness = "low" | "medium" | "high";
export type Complexity = "simple" | "medium" | "complex";
export type AgreementLevel = "high" | "partial" | "divergent";
/** simple: one fast model. research: cross-check. chat: the saved conversation. */
export type AnswerTask = "simple" | "research" | "chat";
export type SynthesisTier = "fast" | "strong";

export type QueryPlan = {
  language: QueryLanguage;
  category: QueryCategory;
  freshness: Freshness;
  complexity: Complexity;
  task: AnswerTask;
  synthesisTier: SynthesisTier;
  /** Independent drafts to request before synthesis. The synthesizer is excluded. */
  perspectiveCount: number;
  /** Provider ids the router decided to consult for this question. */
  aiProviders: string[];
  searchProvider: string;
  maxSources: number;
};

export type NaatSource = {
  id: string;
  title: string;
  url: string;
  domain: string;
  snippet: string;
  publishedAt?: string | undefined;
  rank: number;
  /** True while the pipeline runs in demo mode. */
  demo: boolean;
};

export type NaatPerspective = {
  provider: string;
  providerLabel: string;
  model: string;
  summary: string;
  agrees: string[];
  differs: string[];
  latencyMs: number;
  status: "ok" | "unavailable";
};

export type NaatAnswer = {
  id: string;
  question: string;
  language: QueryLanguage;
  headline: string;
  paragraphs: string[];
  keyPoints: string[];
  highlight?: string | undefined;
  agreementLevel: AgreementLevel;
  sources: NaatSource[];
  perspectives: NaatPerspective[];
  plan: QueryPlan;
  metadata: {
    demoMode: boolean;
    latencyMs: number;
    estimatedCostUsd: number;
    createdAt: string;
    providerErrors: string[];
    ttftMs?: number;
    searchMs?: number;
    cached?: boolean;
  };
};

export const MAX_QUESTION_LENGTH = 500;
