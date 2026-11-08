import { generateGroundedAnswer } from "./ai-answer.server";
import { collectPerspectives } from "./perspectives.server";
import { planQuery } from "./router";
import type { NaatAnswer, NaatSource, QueryPlan } from "./types";
import { REGIONAL_SEARCH_TIMEOUT_MS, FALLBACK_SEARCH_TIMEOUT_MS } from './answer-policy';
import { researchFetch } from './research-fetch.server';

type WikipediaPage = {
  pageid?: number;
  index?: number;
  title?: string;
  extract?: string;
  fullurl?: string;
};

async function searchWikipedia(question: string, plan: QueryPlan, signal?: AbortSignal): Promise<NaatSource[]> {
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

  const response = await researchFetch(url, {
    headers: { Accept: "application/json", "User-Agent": "Naat.si/1.0 sourced-answer" },
  }, FALLBACK_SEARCH_TIMEOUT_MS, signal);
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

async function searchBrave(question: string, plan: QueryPlan, signal?: AbortSignal): Promise<NaatSource[]> {
  const key = process.env["BRAVE_SEARCH_API_KEY"];
  if (!key) throw new Error("brave_not_configured");

  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.searchParams.set("q", question);
  url.searchParams.set("count", String(plan.maxSources));
  url.searchParams.set("search_lang", plan.language);
  if (plan.freshness === "high") url.searchParams.set("freshness", "pw");

  const response = await researchFetch(url, {
    headers: { Accept: "application/json", "X-Subscription-Token": key },
  }, FALLBACK_SEARCH_TIMEOUT_MS, signal);
  if (!response.ok) throw new Error("brave_request_failed");

  const payload = (await response.json()) as {
    web?: { results?: Array<{ title?: string; url?: string; description?: string; age?: string }> };
  };
  return (payload.web?.results ?? []).slice(0, plan.maxSources).flatMap((result, index) => {
    if (!result.url || !result.title || !result.description) return [];
    try {
      return [{
        id: `brave-${index + 1}`,
        title: result.title,
        url: result.url,
        domain: new URL(result.url).hostname.replace(/^www\./, ""),
        snippet: result.description.replace(/<[^>]+>/g, ""),
        publishedAt: result.age,
        rank: index + 1,
        demo: false,
      }];
    } catch {
      return [];
    }
  });
}

// Mexico-first web retrieval via Google Search grounding: Mexican sources,
// then the rest of Latin America, then anything else.
async function searchRegionalWeb(question: string, plan: QueryPlan, signal?: AbortSignal): Promise<NaatSource[]> {
  const key = process.env["GEMINI_API_KEY"];
  if (!key) throw new Error("gemini_not_configured");
  const instruction =
    "Busca en la web priorizando en este orden: 1) fuentes de México (sitios .mx, gobierno, universidades y medios mexicanos), 2) fuentes de Latinoamérica, 3) otras fuentes solo si faltan datos. Resume los hallazgos clave con datos concretos en 4 a 6 frases en español.";
  const res = await researchFetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",
    {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        tools: [{ google_search: {} }],
        contents: [{ role: "user", parts: [{ text: `${instruction}\n\nPregunta: ${question}` }] }],
      }),
    }, REGIONAL_SEARCH_TIMEOUT_MS, signal,
  );
  if (!res.ok) throw new Error(`regional_search_${res.status}`);
  type Chunk = { web?: { uri?: string; title?: string } };
  type Support = { segment?: { text?: string }; groundingChunkIndices?: number[] };
  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; groundingMetadata?: { groundingChunks?: Chunk[]; groundingSupports?: Support[] } }>;
  };
  const meta = json.candidates?.[0]?.groundingMetadata;
  const summary = (json.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join(" ").trim();
  const chunks = meta?.groundingChunks ?? [];
  const snippets = new Map<number, string[]>();
  for (const support of meta?.groundingSupports ?? []) {
    for (const i of support.groundingChunkIndices ?? []) {
      if (support.segment?.text) snippets.set(i, [...(snippets.get(i) ?? []), support.segment.text]);
    }
  }
  const seen = new Set<string>();
  const sources: NaatSource[] = [];
  chunks.forEach((chunk, i) => {
    const domain = chunk.web?.title?.replace(/^www\./, "") ?? "";
    const text = ((snippets.get(i) ?? []).join(" ") || summary).trim();
    if (!chunk.web?.uri || !domain || !text || seen.has(domain)) return;
    seen.add(domain);
    sources.push({
      id: `web-${i + 1}`,
      title: domain,
      url: chunk.web.uri,
      domain,
      snippet: text.slice(0, 900),
      rank: sources.length + 1,
      demo: false,
    });
  });
  // Mexican domains first, then Latin American country domains, then the rest.
  const LATAM = /\.(ar|bo|br|cl|co|cr|cu|do|ec|gt|hn|ni|pa|pe|py|sv|uy|ve)$/;
  const tier = (d: string) => (d.endsWith(".mx") || d.includes("mexico") ? 0 : LATAM.test(d) ? 1 : 2);
  return sources
    .sort((a, b) => tier(a.domain) - tier(b.domain) || a.rank - b.rank)
    .map((source, index) => ({ ...source, rank: index + 1 }))
    .slice(0, plan.maxSources);
}

async function retrieveSources(question: string, plan: QueryPlan, signal?: AbortSignal) {
  const providerErrors: string[] = [];
  try {
    const regional = await searchRegionalWeb(question, plan, signal);
    if (regional.length > 0) return { sources: regional, providerErrors };
  } catch (error) {
    console.warn("naat_regional_search_failed", error instanceof Error ? error.message : "unknown");
    providerErrors.push("regional_fallback");
  }
  // Fetch fallbacks together, but still prefer Brave over Wikipedia.
  const [braveSources, wikipediaSources] = await Promise.all([
    searchBrave(question, plan, signal).catch(() => { providerErrors.push('search_fallback'); return []; }),
    searchWikipedia(question, plan, signal).catch(() => []),
  ]);
  const sources = braveSources.length ? braveSources : wikipediaSources;
  if (sources.length === 0) providerErrors.push("no_sources");
  return { sources, providerErrors };
}

export async function runNaatSearch(question: string, previousQuestion?: string): Promise<NaatAnswer> {
  const startedAt = Date.now();
  const displayQuestion = question;
  if (previousQuestion) question = `Previous question for context: ${previousQuestion}\nFollow-up question: ${question}`;
  const plan = planQuery(displayQuestion);
  const { sources, providerErrors } = await retrieveSources(question, plan);
  const drafts = await collectPerspectives(question, plan.language, sources);
  const okDrafts = drafts.filter((d) => d.status === "ok");

  try {
    const generated = await generateGroundedAnswer(
      question,
      plan.language,
      sources,
      okDrafts.map((d) => ({ label: d.providerLabel, text: d.text })),
    );
    return {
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
        aiProviders: [...new Set(["openai", ...okDrafts.map((d) => d.provider)])],
        searchProvider: sources[0]?.id.startsWith("web-") ? "google-mx" : sources[0]?.id.startsWith("brave") ? "brave" : "wikipedia",
      },
      metadata: {
        demoMode: false,
        latencyMs: Date.now() - startedAt,
        estimatedCostUsd: 0,
        createdAt: new Date().toISOString(),
        providerErrors,
      },
    };
  } catch (error) {
    console.error("naat_ai_answer_failed", error instanceof Error ? error.message : "unknown_error");
    throw new Error("No se pudo generar la respuesta. Inténtalo de nuevo.");
  }
}

export async function prepareNaatResearch(question: string, signal?: AbortSignal) {
  const plan = planQuery(question);
  const { sources } = await retrieveSources(question, plan, signal);
  signal?.throwIfAborted();
  const drafts = await collectPerspectives(question, plan.language, sources, signal);
  signal?.throwIfAborted();
  return { plan, sources, drafts };
}