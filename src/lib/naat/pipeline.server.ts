import { planQuery } from "./router";
import type {
  AgreementLevel,
  NaatAnswer,
  NaatPerspective,
  NaatSource,
  QueryPlan,
} from "./types";

/*
 * Provider abstraction. Adding Claude, Grok, Perplexity or Bing later means
 * adding one object that satisfies these interfaces and registering it below —
 * no frontend changes.
 */

export interface SearchProvider {
  id: string;
  label: string;
  search(question: string, plan: QueryPlan): Promise<NaatSource[]>;
}

export interface AIProvider {
  id: string;
  label: string;
  model: string;
  analyze(question: string, sources: NaatSource[], plan: QueryPlan): Promise<NaatPerspective>;
}

export function isDemoMode(): boolean {
  // Demo mode is the default until real credentials are configured.
  const flag = process.env["DEMO_MODE"];
  if (flag === "false") return false;
  return true;
}

/* ---------------------------------- demo ---------------------------------- */

const DEMO_DOMAINS = [
  { domain: "bancomundial.org", name: "Banco Mundial" },
  { domain: "cepal.org", name: "CEPAL" },
  { domain: "numbeo.com", name: "Numbeo" },
  { domain: "reuters.com", name: "Reuters" },
  { domain: "elpais.com", name: "El País" },
  { domain: "statista.com", name: "Statista" },
];

function topic(question: string): string {
  return question
    .replace(/[¿?¡!.]/g, "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .slice(0, 8)
    .join(" ");
}

const demoSearchProvider: SearchProvider = {
  id: "demo-search",
  label: "Demo search",
  async search(question, plan) {
    const subject = topic(question);
    return DEMO_DOMAINS.slice(0, plan.maxSources).map((entry, index) => ({
      id: `demo-source-${index + 1}`,
      title:
        plan.language === "es"
          ? `${entry.name}: datos y contexto sobre ${subject}`
          : `${entry.name}: data and context on ${subject}`,
      url: `https://www.${entry.domain}/`,
      domain: entry.domain,
      snippet:
        plan.language === "es"
          ? `Fuente de ejemplo con cifras y contexto relacionados con ${subject}. En modo demostración NAAT no consulta la web real.`
          : `Example source with figures and context related to ${subject}. In demo mode NAAT does not query the live web.`,
      publishedAt: new Date(Date.now() - (index + 1) * 86_400_000 * 9).toISOString().slice(0, 10),
      rank: index + 1,
      demo: true,
    }));
  },
};

function demoAIProvider(id: string, label: string, model: string, variant: 0 | 1): AIProvider {
  return {
    id,
    label,
    model,
    async analyze(question, sources, plan) {
      const subject = topic(question);
      const es = plan.language === "es";
      const agreesEs = [
        `Las fuentes coinciden en los datos básicos sobre ${subject}.`,
        "La evidencia disponible es reciente y verificable.",
      ];
      const agreesEn = [
        `The sources agree on the basic data about ${subject}.`,
        "The available evidence is recent and verifiable.",
      ];
      const differsEs = variant === 0
        ? [`Da más peso a los datos oficiales que a las encuestas sobre ${subject}.`]
        : [`Prioriza el contexto local y advierte que las cifras varían por región.`];
      const differsEn = variant === 0
        ? [`Gives more weight to official data than to surveys about ${subject}.`]
        : ["Prioritizes local context and warns that figures vary by region."];

      return {
        provider: id,
        providerLabel: label,
        model,
        summary: es
          ? `${label} resume la evidencia sobre ${subject} y señala qué datos están mejor respaldados.`
          : `${label} summarizes the evidence on ${subject} and flags which data is best supported.`,
        agrees: es ? agreesEs : agreesEn,
        differs: es ? differsEs : differsEn,
        latencyMs: 900 + variant * 420 + sources.length * 30,
        status: "ok",
      };
    },
  };
}

/* ------------------------------ real providers ----------------------------- */
// Credentials are read inside the call, never at module scope, and never reach
// the browser. Until keys exist these throw and the pipeline falls back.

const braveSearchProvider: SearchProvider = {
  id: "brave",
  label: "Brave Search",
  async search(question, plan): Promise<NaatSource[]> {
    const key = process.env["BRAVE_SEARCH_API_KEY"];
    if (!key) throw new Error("brave_not_configured");
    const url = new URL("https://api.search.brave.com/res/v1/web/search");
    url.searchParams.set("q", question);
    url.searchParams.set("count", String(plan.maxSources));
    url.searchParams.set("search_lang", plan.language);
    if (plan.freshness === "high") url.searchParams.set("freshness", "pw");
    const response = await fetch(url, {
      headers: { Accept: "application/json", "X-Subscription-Token": key },
    });
    if (!response.ok) throw new Error("brave_request_failed");
    const payload = (await response.json()) as {
      web?: { results?: Array<{ title?: string; url?: string; description?: string; age?: string }> };
    };
    const results = payload.web?.results ?? [];
    return results.slice(0, plan.maxSources).map((result, index) => ({
      id: `brave-${index + 1}`,
      title: result.title ?? "",
      url: result.url ?? "",
      domain: result.url ? new URL(result.url).hostname.replace(/^www\./, "") : "",
      snippet: (result.description ?? "").replace(/<[^>]+>/g, ""),
      publishedAt: result.age,
      rank: index + 1,
      demo: false,
    }));
  },
};

/* -------------------------------- synthesis -------------------------------- */

function agreementFrom(perspectives: NaatPerspective[]): AgreementLevel {
  const ok = perspectives.filter((p) => p.status === "ok");
  if (ok.length < 2) return "partial";
  const differing = ok.reduce((total, p) => total + p.differs.length, 0);
  if (differing === 0) return "high";
  return differing <= ok.length ? "partial" : "divergent";
}

function synthesize(
  question: string,
  plan: QueryPlan,
  sources: NaatSource[],
  perspectives: NaatPerspective[],
): Pick<NaatAnswer, "headline" | "paragraphs" | "keyPoints" | "highlight" | "agreementLevel"> {
  const es = plan.language === "es";
  const subject = topic(question);
  const agreementLevel = agreementFrom(perspectives);

  return {
    headline: es
      ? `Esto es lo que dicen las fuentes y las inteligencias sobre ${subject}.`
      : `Here is what the sources and intelligences say about ${subject}.`,
    paragraphs: es
      ? [
          `Según las ${sources.length} fuentes consultadas, la evidencia sobre ${subject} apunta en una dirección común, con matices según la región y la fecha de los datos.`,
          `NAAT comparó ${perspectives.length} análisis de inteligencia artificial sobre esa misma evidencia. Las coincidencias aparecen en los datos verificables; las diferencias, en la interpretación y en el peso que cada una da al contexto local.`,
        ]
      : [
          `Across the ${sources.length} sources consulted, the evidence about ${subject} points in a common direction, with nuances depending on region and data date.`,
          `NAAT compared ${perspectives.length} AI analyses of that same evidence. Agreement shows up in the verifiable data; differences appear in interpretation and in how much weight each gives local context.`,
        ],
    keyPoints: es
      ? [
          "Las cifras principales están respaldadas por más de una fuente.",
          "Los datos cambian por región, así que conviene revisar la fuente específica.",
          "Donde las inteligencias difieren, NAAT lo muestra en lugar de esconderlo.",
        ]
      : [
          "The headline figures are backed by more than one source.",
          "The data varies by region, so check the specific source.",
          "Where the intelligences differ, NAAT shows it instead of hiding it.",
        ],
    highlight: es
      ? "Revisa siempre las fuentes citadas antes de tomar una decisión importante."
      : "Always review the cited sources before making an important decision.",
    agreementLevel,
  };
}

/* --------------------------------- pipeline -------------------------------- */

export async function runNaatSearch(question: string): Promise<NaatAnswer> {
  const startedAt = Date.now();
  const plan = planQuery(question);
  const demo = isDemoMode();
  const providerErrors: string[] = [];

  let sources: NaatSource[] = [];
  try {
    sources = demo
      ? await demoSearchProvider.search(question, plan)
      : await braveSearchProvider.search(question, plan);
  } catch {
    providerErrors.push("search_unavailable");
    sources = await demoSearchProvider.search(question, plan);
  }

  const registry: Record<string, AIProvider> = {
    openai: demoAIProvider("openai", "OpenAI", "gpt-demo", 0),
    gemini: demoAIProvider("gemini", "Gemini", "gemini-demo", 1),
  };

  const settled = await Promise.allSettled(
    plan.aiProviders.map((id) => registry[id]!.analyze(question, sources, plan)),
  );

  const perspectives: NaatPerspective[] = settled.map((result, index) => {
    if (result.status === "fulfilled") return result.value;
    const id = plan.aiProviders[index]!;
    providerErrors.push(`${id}_unavailable`);
    return {
      provider: id,
      providerLabel: registry[id]?.label ?? id,
      model: registry[id]?.model ?? "",
      summary: "",
      agrees: [],
      differs: [],
      latencyMs: 0,
      status: "unavailable",
    };
  });

  const synthesis = synthesize(question, plan, sources, perspectives);

  return {
    id: crypto.randomUUID(),
    question,
    language: plan.language,
    ...synthesis,
    sources,
    perspectives,
    plan,
    metadata: {
      demoMode: demo,
      latencyMs: Date.now() - startedAt,
      estimatedCostUsd: demo ? 0 : perspectives.length * 0.004,
      createdAt: new Date().toISOString(),
      providerErrors,
    },
  };
}
