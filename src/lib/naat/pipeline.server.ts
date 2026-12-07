import { generateGroundedAnswer } from "./ai-answer.server";
import {
  FAST_SEARCH_TIMEOUT_MS,
  FALLBACK_SEARCH_TIMEOUT_MS,
  NO_PROVIDERS_MESSAGE,
  REGIONAL_SEARCH_TIMEOUT_MS,
} from "./answer-policy";
import { collectPerspectives } from "./perspectives.server";
import { geminiGroundingModel } from "./provider-catalog";
import {
  isCoolingDown,
  markFailure,
  NaatProviderError,
  ProviderHttpError,
} from "./provider-health";
import { hasConfiguredProvider } from "./providers.server";
import { questionKey } from "./question-key";
import { planQuery } from "./router";
import { searchCache, answerCache } from "./answer-store";
import { duckDuckGoSources, preferRegionalSources } from "./search-parse";
import { logNaatTiming } from "./timing";
import type { NaatAnswer, NaatSource, QueryPlan } from "./types";
import { researchFetch } from "./research-fetch.server";

type WikipediaPage = {
  pageid?: number;
  index?: number;
  title?: string;
  extract?: string;
  fullurl?: string;
};

function requireProviders() {
  if (!hasConfiguredProvider()) throw new NaatProviderError("no_providers", NO_PROVIDERS_MESSAGE);
}

async function searchWikipedia(
  question: string,
  plan: QueryPlan,
  signal?: AbortSignal,
): Promise<NaatSource[]> {
  const url = new URL(`https://${plan.language}.wikipedia.org/w/api.php`);
  url.searchParams.set("action", "query");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", question);
  url.searchParams.set("gsrlimit", String(plan.maxSources));
  url.searchParams.set("prop", "extracts|info");
  url.searchParams.set("exintro", "1");
  url.searchParams.set("explaintext", "1");
  url.searchParams.set("inprop", "url");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await researchFetch(
    url,
    {
      headers: {
        Accept: "application/json",
        "User-Agent": "Naat.si/1.0 (sourced-answer; +https://naat.si)",
      },
    },
    FALLBACK_SEARCH_TIMEOUT_MS,
    signal,
  );
  if (!response.ok) throw new Error("wikipedia_request_failed");

  const payload = (await response.json()) as { query?: { pages?: Record<string, WikipediaPage> } };
  return Object.values(payload.query?.pages ?? {})
    .sort((a, b) => (a.index ?? 999) - (b.index ?? 999))
    .map((page, index) => ({
      id: `wikipedia-${page.pageid ?? index + 1}`,
      title: page.title ?? "Wikipedia",
      url: page.fullurl ?? `https://${plan.language}.wikipedia.org/`,
      domain: `${plan.language}.wikipedia.org`,
      snippet: (page.extract ?? "").replace(/\s+/g, " ").trim().slice(0, 900),
      rank: index + 1,
      demo: false,
    }))
    .filter((source) => source.snippet.length > 0)
    .slice(0, plan.maxSources);
}

async function searchBrave(
  question: string,
  plan: QueryPlan,
  signal?: AbortSignal,
): Promise<NaatSource[]> {
  const key = process.env["BRAVE_SEARCH_API_KEY"];
  if (!key) return [];

  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.searchParams.set("q", question);
  url.searchParams.set("count", String(plan.maxSources));
  url.searchParams.set("search_lang", plan.language);
  url.searchParams.set("country", "MX");
  if (plan.freshness === "high") url.searchParams.set("freshness", "pw");

  const response = await researchFetch(
    url,
    {
      headers: { Accept: "application/json", "X-Subscription-Token": key },
    },
    FALLBACK_SEARCH_TIMEOUT_MS,
    signal,
  );
  if (!response.ok) throw new Error("brave_request_failed");

  const payload = (await response.json()) as {
    web?: { results?: Array<{ title?: string; url?: string; description?: string; age?: string }> };
  };
  const sources = (payload.web?.results ?? [])
    .slice(0, plan.maxSources)
    .flatMap((result, index) => {
      if (!result.url || !result.title || !result.description) return [];
      try {
        return [
          {
            id: `brave-${index + 1}`,
            title: result.title,
            url: result.url,
            domain: new URL(result.url).hostname.replace(/^www\./, ""),
            snippet: result.description.replace(/<[^>]+>/g, ""),
            publishedAt: result.age,
            rank: index + 1,
            demo: false,
          },
        ];
      } catch {
        return [];
      }
    });
  return preferRegionalSources(sources).slice(0, plan.maxSources);
}

// No key. Mexico Spanish region. Used when Brave is absent or returns nothing.
async function searchDuckDuckGo(
  question: string,
  plan: QueryPlan,
  signal?: AbortSignal,
): Promise<NaatSource[]> {
  const body = new URLSearchParams({ q: question.slice(0, 400), kl: "mx-es" });
  if (plan.freshness === "high") body.set("df", "w");
  const response = await researchFetch(
    "https://html.duckduckgo.com/html/",
    {
      method: "POST",
      headers: {
        Accept: "text/html",
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept-Language": "es-MX,es;q=0.9",
        "User-Agent": "Naat.si/1.0 (sourced-answer; +https://naat.si)",
      },
      body,
    },
    FALLBACK_SEARCH_TIMEOUT_MS,
    signal,
  );
  if (!response.ok) throw new Error("duckduckgo_request_failed");
  return duckDuckGoSources(await response.text(), plan.maxSources);
}

// Mexico-first web retrieval via Google Search grounding: Mexican sources,
// then the rest of Latin America, then anything else.
async function searchRegionalWeb(
  question: string,
  plan: QueryPlan,
  signal?: AbortSignal,
): Promise<NaatSource[]> {
  const key = process.env["GEMINI_API_KEY"];
  if (!key) throw new Error("gemini_not_configured");
  if (isCoolingDown("gemini")) throw new Error("gemini_cooling");
  const instruction =
    "Busca en la web priorizando en este orden: 1) fuentes de México (sitios .mx, gobierno, universidades y medios mexicanos), 2) fuentes de Latinoamérica en español, 3) otras fuentes solo si faltan datos. Resume los hallazgos clave con datos concretos en 4 a 6 frases en español.";
  const timeout =
    plan.synthesisTier === "fast" ? FAST_SEARCH_TIMEOUT_MS : REGIONAL_SEARCH_TIMEOUT_MS;
  const res = await researchFetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${geminiGroundingModel()}:generateContent`,
    {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        tools: [{ google_search: {} }],
        contents: [{ role: "user", parts: [{ text: `${instruction}\n\nPregunta: ${question}` }] }],
      }),
    },
    timeout,
    signal,
  );
  if (!res.ok) throw new ProviderHttpError(res.status);
  type Chunk = { web?: { uri?: string; title?: string } };
  type Support = { segment?: { text?: string }; groundingChunkIndices?: number[] };
  const json = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
      groundingMetadata?: { groundingChunks?: Chunk[]; groundingSupports?: Support[] };
    }>;
  };
  const meta = json.candidates?.[0]?.groundingMetadata;
  const summary = (json.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join(" ")
    .trim();
  const chunks = meta?.groundingChunks ?? [];
  const snippets = new Map<number, string[]>();
  for (const support of meta?.groundingSupports ?? []) {
    for (const index of support.groundingChunkIndices ?? []) {
      if (support.segment?.text)
        snippets.set(index, [...(snippets.get(index) ?? []), support.segment.text]);
    }
  }
  const seen = new Set<string>();
  const sources: NaatSource[] = [];
  chunks.forEach((chunk, index) => {
    const domain = chunk.web?.title?.replace(/^www\./, "") ?? "";
    const text = ((snippets.get(index) ?? []).join(" ") || summary).trim();
    if (!chunk.web?.uri || !domain || !text || seen.has(domain)) return;
    seen.add(domain);
    sources.push({
      id: `web-${index + 1}`,
      title: domain,
      url: chunk.web.uri,
      domain,
      snippet: text.slice(0, 900),
      rank: sources.length + 1,
      demo: false,
    });
  });
  return preferRegionalSources(sources).slice(0, plan.maxSources);
}

async function loadSources(question: string, plan: QueryPlan, signal?: AbortSignal) {
  const providerErrors: string[] = [];
  try {
    const regional = await searchRegionalWeb(question, plan, signal);
    if (regional.length > 0) return { sources: regional, providerErrors };
  } catch (error) {
    if (!(
      error instanceof Error &&
      (error.message === "gemini_not_configured" || error.message === "gemini_cooling")
    )) {
      if (
        error instanceof ProviderHttpError &&
        (error.status === 429 ||
          error.status === 401 ||
          error.status === 403 ||
          error.status === 404 ||
          error.status === 503)
      ) {
        markFailure("gemini", error.status, Date.now(), error.retryAfterMs);
      }
      console.warn(
        "naat_regional_search_failed",
        error instanceof ProviderHttpError ? error.status : "unavailable",
      );
      providerErrors.push("regional_fallback");
    }
  }
  // Stop at the first search that returns pages, so a slow fallback cannot
  // hold an answer that already has sources.
  const braveSources = await searchBrave(question, plan, signal).catch(() => {
    providerErrors.push("search_fallback");
    return [];
  });
  if (braveSources.length > 0) return { sources: braveSources, providerErrors };
  const duckSources = await searchDuckDuckGo(question, plan, signal).catch(() => {
    providerErrors.push("duckduckgo_fallback");
    return [];
  });
  if (duckSources.length > 0) return { sources: duckSources, providerErrors };
  const wikipediaSources = await searchWikipedia(question, plan, signal).catch(() => []);
  if (wikipediaSources.length === 0) providerErrors.push("no_sources");
  return { sources: wikipediaSources, providerErrors };
}

export async function retrieveSources(question: string, plan: QueryPlan, signal?: AbortSignal) {
  const key = questionKey(question);
  const hit = searchCache.get(key);
  if (hit) return { sources: hit.sources, providerErrors: [...hit.providerErrors] };
  const result = await loadSources(question, plan, signal);
  if (result.sources.length > 0) searchCache.set(key, result);
  return result;
}

function searchProviderFor(sources: NaatSource[]) {
  const id = sources[0]?.id ?? "";
  if (id.startsWith("web-")) return "google-mx";
  if (id.startsWith("brave")) return "brave";
  if (id.startsWith("ddg")) return "duckduckgo";
  return "wikipedia";
}

async function answerQuestion(
  question: string,
  displayQuestion: string,
  mode: "search" | "chat",
  signal?: AbortSignal,
) {
  const startedAt = Date.now();
  requireProviders();
  const plan = planQuery(displayQuestion, mode);
  const { sources, providerErrors } = await retrieveSources(question, plan, signal);
  const drafts = await collectPerspectives(question, plan.language, sources, signal, plan);
  signal?.throwIfAborted();
  const okDrafts = drafts.filter((draft) => draft.status === "ok");
  const generated = await generateGroundedAnswer(
    question,
    plan.language,
    sources,
    okDrafts.map((draft) => ({ label: draft.providerLabel, text: draft.text })),
    { tier: plan.synthesisTier, ...(signal ? { signal } : {}) },
  );
  return { startedAt, plan, sources, providerErrors, drafts, generated };
}

export async function runNaatSearch(
  question: string,
  previousQuestion?: string,
): Promise<NaatAnswer> {
  const displayQuestion = question;
  const cacheKey = questionKey(displayQuestion, previousQuestion);
  const cached = answerCache.get(cacheKey);
  if (cached) {
    const latencyMs = 1;
    logNaatTiming({
      task: cached.plan.task,
      cached: true,
      ttftMs: 0,
      searchMs: 0,
      synthesisMs: 0,
      totalMs: latencyMs,
    });
    return {
      ...cached,
      id: crypto.randomUUID(),
      metadata: { ...cached.metadata, cached: true, latencyMs, ttftMs: 0 },
    };
  }
  if (previousQuestion)
    question = `Pregunta anterior, como contexto: ${previousQuestion}\nPregunta de seguimiento: ${question}`;
  try {
    const { startedAt, plan, sources, providerErrors, drafts, generated } = await answerQuestion(
      question,
      displayQuestion,
      "search",
    );
    const okDrafts = drafts.filter((draft) => draft.status === "ok");
    const latencyMs = Date.now() - startedAt;
    logNaatTiming({
      task: plan.task,
      cached: false,
      ttftMs: latencyMs,
      searchMs: latencyMs,
      synthesisMs: generated.latencyMs,
      totalMs: latencyMs,
    });
    const answer: NaatAnswer = {
      id: crypto.randomUUID(),
      question: displayQuestion,
      language: plan.language,
      headline: generated.answer.headline,
      paragraphs: generated.answer.paragraphs,
      keyPoints: generated.answer.keyPoints,
      highlight: generated.answer.highlight,
      agreementLevel: generated.answer.agreementLevel,
      sources,
      perspectives: drafts.map(({ text: _text, ...perspective }) => perspective),
      plan: {
        ...plan,
        aiProviders: [
          ...new Set([generated.providerId, ...okDrafts.map((draft) => draft.provider)]),
        ],
        searchProvider: searchProviderFor(sources),
      },
      metadata: {
        demoMode: false,
        latencyMs,
        estimatedCostUsd: 0,
        createdAt: new Date().toISOString(),
        providerErrors,
        ttftMs: latencyMs,
        cached: false,
      },
    };
    answerCache.set(cacheKey, answer);
    return answer;
  } catch (error) {
    if (error instanceof NaatProviderError) throw error;
    console.error("naat_ai_answer_failed", error instanceof Error ? error.name : "unknown_error");
    throw new NaatProviderError(
      "all_failed",
      "No se pudo generar la respuesta. Inténtalo de nuevo.",
    );
  }
}

export async function prepareNaatResearch(
  question: string,
  signal?: AbortSignal,
  mode: "search" | "chat" = "search",
  planQuestion?: string,
) {
  requireProviders();
  const plan = planQuery(planQuestion ?? question, mode);
  const { sources } = await retrieveSources(question, plan, signal);
  signal?.throwIfAborted();
  const drafts = await collectPerspectives(question, plan.language, sources, signal, plan);
  signal?.throwIfAborted();
  return { plan, sources, drafts };
}
