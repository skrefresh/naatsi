import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { parseAnswer } from "../src/lib/naat/ai-answer.server";
import { planQuery } from "../src/lib/naat/router";
import {
  buildProviderRequest,
  DEFAULT_GEMINI_GROUNDING_MODEL,
  geminiGroundingModel,
  PROVIDERS,
  providerById,
} from "../src/lib/naat/provider-catalog";
import {
  cooldownRemaining,
  isCoolingDown,
  markFailure,
  markSuccess,
  resetProviderHealth,
} from "../src/lib/naat/provider-health";
import { completeWithFallback, streamWithFallback } from "../src/lib/naat/providers.server";
import { retrieveSources } from "../src/lib/naat/pipeline.server";
import { duckDuckGoSources, preferRegionalSources } from "../src/lib/naat/search-parse";

const PROVIDER_KEYS = [
  "GROQ_API_KEY",
  "GEMINI_API_KEY",
  "CEREBRAS_API_KEY",
  "DEEPSEEK_API_KEY",
  "OPENAI_API_KEY",
  "MISTRAL_API_KEY",
  "OPENROUTER_API_KEY",
];

const originalFetch = globalThis.fetch;
const savedEnv = new Map<string, string | undefined>();

function clearKeys() {
  for (const key of PROVIDER_KEYS) delete process.env[key];
  resetProviderHealth();
}

beforeEach(() => {
  for (const key of PROVIDER_KEYS) savedEnv.set(key, process.env[key]);
  clearKeys();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  clearKeys();
  for (const [key, value] of savedEnv) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("question routing", () => {
  test("a short factual question uses one fast model and no cross-check", () => {
    const plan = planQuery("¿Qué es el SAT?");
    expect(plan.language).toBe("es");
    expect(plan.task).toBe("simple");
    expect(plan.synthesisTier).toBe("fast");
    expect(plan.perspectiveCount).toBe(0);
    expect(plan.aiProviders).toEqual([]);
  });

  test("a comparison is research and fans out before a stronger synthesis", () => {
    const plan = planQuery(
      "Compara el IVA de México con el de Argentina y explica las diferencias",
    );
    expect(plan.task).toBe("research");
    expect(plan.complexity).toBe("complex");
    expect(plan.synthesisTier).toBe("strong");
    expect(plan.perspectiveCount).toBe(3);
    expect(plan.aiProviders.length).toBe(3);
  });

  test("a medium recommendation still cross-checks, with fewer drafts", () => {
    const plan = planQuery("¿Cuál es la mejor universidad pública de México para ingeniería?");
    expect(plan.task).toBe("research");
    expect(plan.complexity).toBe("medium");
    expect(plan.perspectiveCount).toBe(2);
    expect(plan.synthesisTier).toBe("strong");
  });

  test("chat stays chat, and a complex chat question still cross-checks", () => {
    expect(planQuery("hola", "chat").task).toBe("chat");
    expect(planQuery("hola", "chat").synthesisTier).toBe("fast");
    expect(planQuery("hola", "chat").perspectiveCount).toBe(0);
    const complex = planQuery(
      "Compara el IVA de México y el de Chile con el detalle de las reformas",
      "chat",
    );
    expect(complex.task).toBe("chat");
    expect(complex.synthesisTier).toBe("strong");
    expect(complex.perspectiveCount).toBe(2);
  });
});

describe("provider catalog", () => {
  test("uses the free-tier model ids checked on 6 Dec 2026", () => {
    expect(providerById("groq").models.fast[0]?.id).toBe("openai/gpt-oss-20b");
    expect(providerById("groq").models.strong[0]?.id).toBe("openai/gpt-oss-120b");
    expect(providerById("gemini").models.fast[0]?.id).toBe("gemini-3.5-flash-lite");
    expect(providerById("gemini").models.strong[0]?.id).toBe("gemini-3.8-flash");
    expect(providerById("gemini").models.strong[1]?.id).toBe("gemini-3.5-flash-lite");
    expect(geminiGroundingModel({})).toBe("gemini-3.5-flash-lite");
    expect(geminiGroundingModel({})).toBe(DEFAULT_GEMINI_GROUNDING_MODEL);
    expect(geminiGroundingModel({ GEMINI_GROUNDING_MODEL: "gemini-3.8-flash" })).toBe(
      "gemini-3.8-flash",
    );
    expect(providerById("cerebras").models.fast[0]?.id).toBe("qwen-3.8-27b");
    expect(providerById("deepseek").models.fast[0]?.id).toBe("deepseek-flash");
    expect(providerById("openrouter").models.strong[0]?.id).toBe(
      "nvidia/nemotron-3-ultra-550b-a55b:free",
    );
    expect(providerById("openai").models.strong[0]?.id).toBe("gpt-5.2");
    expect(PROVIDERS.map((provider) => provider.envKey)).not.toContain("GITHUB_TOKEN");
  });

  test("disables DeepSeek thinking and Cerebras reasoning on the fast call", () => {
    const deepseek = buildProviderRequest(
      providerById("deepseek"),
      providerById("deepseek").models.fast[0]!,
      [{ role: "user", content: "hola" }],
      false,
      200,
    );
    expect(deepseek.url).toBe("https://api.deepseek.com/chat/completions");
    expect(deepseek.body["thinking"]).toEqual({ type: "disabled" });

    const cerebras = buildProviderRequest(
      providerById("cerebras"),
      providerById("cerebras").models.fast[0]!,
      [{ role: "user", content: "hola" }],
      false,
      200,
    );
    expect(cerebras.url).toBe("https://api.cerebras.ai/v1/chat/completions");
    expect(cerebras.body["reasoning_effort"]).toBe("none");
    expect(cerebras.body["model"]).toBe("qwen-3.8-27b");
  });
});

describe("provider cooldown", () => {
  test("a 429 cools the provider down, and a success clears it", () => {
    markFailure("groq", 429, 1_000);
    expect(isCoolingDown("groq", 1_000 + 10_000)).toBe(true);
    expect(isCoolingDown("groq", 1_000 + 45_000)).toBe(false);
    markSuccess("groq");
    expect(isCoolingDown("groq", 9_000_000)).toBe(false);
  });

  test("repeated errors wait longer, and Retry-After can extend the wait", () => {
    markFailure("openai", 500, 0);
    markFailure("openai", 500, 0);
    expect(cooldownRemaining("openai", 0)).toBe(30_000);
    markSuccess("openai");
    markFailure("groq", 429, 5_000, 120_000);
    expect(cooldownRemaining("groq", 5_000)).toBe(120_000);
  });
});

describe("provider fallback", () => {
  test("a rate-limited provider is skipped for the next provider", async () => {
    process.env["GROQ_API_KEY"] = "groq-test";
    process.env["GEMINI_API_KEY"] = "gemini-test";
    const urls: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      urls.push(url);
      if (url.includes("groq.com"))
        return new Response("limit", { status: 429, headers: { "retry-after": "30" } });
      return Response.json({ choices: [{ message: { content: "Hola desde Gemini" } }] });
    }) as typeof fetch;

    const first = await completeWithFallback({
      tier: "fast",
      messages: [{ role: "user", content: "¿Qué es el SAT?" }],
    });
    expect(first.providerId).toBe("gemini");
    expect(first.text).toBe("Hola desde Gemini");
    expect(urls.some((url) => url.includes("groq.com"))).toBe(true);
    expect(isCoolingDown("groq")).toBe(true);

    urls.length = 0;
    const second = await completeWithFallback({
      tier: "fast",
      messages: [{ role: "user", content: "otra" }],
    });
    expect(second.providerId).toBe("gemini");
    expect(urls.every((url) => url.includes("generativelanguage.googleapis.com"))).toBe(true);
  });

  test("an OpenAI model error falls through to the next model on the same key", async () => {
    process.env["OPENAI_API_KEY"] = "openai-test";
    const urls: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      urls.push(url);
      if (url.endsWith("/responses")) return new Response("missing", { status: 404 });
      return Response.json({ choices: [{ message: { content: "Respuesta de respaldo" } }] });
    }) as typeof fetch;

    const result = await completeWithFallback({
      tier: "strong",
      messages: [{ role: "user", content: "explica" }],
    });
    expect(result.model).toBe("gpt-4o-mini");
    expect(result.text).toBe("Respuesta de respaldo");
    expect(urls.map((url) => new URL(url).pathname)).toEqual([
      "/v1/responses",
      "/v1/chat/completions",
    ]);
    expect(isCoolingDown("openai")).toBe(false);
  });

  test("no configured provider returns a Spanish error", async () => {
    await expect(
      completeWithFallback({ tier: "fast", messages: [{ role: "user", content: "hola" }] }),
    ).rejects.toMatchObject({
      code: "no_providers",
      message: expect.stringMatching(/Ningún proveedor/),
    });
  });

  test("when every provider fails, the error stays in Spanish", async () => {
    process.env["GROQ_API_KEY"] = "groq-test";
    process.env["GEMINI_API_KEY"] = "gemini-test";
    globalThis.fetch = (async () => new Response("down", { status: 500 })) as typeof fetch;
    await expect(
      completeWithFallback({ tier: "fast", messages: [{ role: "user", content: "hola" }] }),
    ).rejects.toMatchObject({
      code: "all_failed",
      message: expect.stringMatching(/Inténtalo de nuevo/),
    });
    expect(isCoolingDown("groq")).toBe(true);
    expect(isCoolingDown("gemini")).toBe(true);
  });

  test("a Gemini 503 cools that provider and the answer comes from Groq", async () => {
    process.env["GEMINI_API_KEY"] = "gemini-test";
    process.env["GROQ_API_KEY"] = "groq-test";
    const urls: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      urls.push(url);
      if (url.includes("generativelanguage.googleapis.com"))
        return new Response("high demand", { status: 503 });
      return Response.json({ choices: [{ message: { content: "Respuesta de Groq" } }] });
    }) as typeof fetch;

    const result = await completeWithFallback({
      tier: "strong",
      messages: [{ role: "user", content: "explica el SAT" }],
    });
    expect(result.providerId).toBe("groq");
    expect(result.text).toBe("Respuesta de Groq");
    expect(isCoolingDown("gemini")).toBe(true);
    expect(isCoolingDown("groq")).toBe(false);
    expect(urls.filter((url) => url.includes("generativelanguage.googleapis.com"))).toHaveLength(2);
  });

  test("a Gemini 404 falls through to OpenRouter instead of failing the answer", async () => {
    process.env["GEMINI_API_KEY"] = "gemini-test";
    process.env["OPENROUTER_API_KEY"] = "openrouter-test";
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      if (String(input).includes("generativelanguage.googleapis.com"))
        return new Response("no longer available", { status: 404 });
      return Response.json({ choices: [{ message: { content: "Respuesta libre" } }] });
    }) as typeof fetch;

    const result = await completeWithFallback({
      tier: "fast",
      messages: [{ role: "user", content: "hola" }],
    });
    expect(result.providerId).toBe("openrouter");
    expect(result.text).toBe("Respuesta libre");
    expect(isCoolingDown("gemini")).toBe(true);
  });

  test("a grounding 404 cools Gemini and the search continues with DuckDuckGo", async () => {
    process.env["GEMINI_API_KEY"] = "gemini-test";
    const urls: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      urls.push(url);
      if (url.includes(":generateContent")) return new Response("retired", { status: 404 });
      return new Response(
        `<a class="result__a" href="https://duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.gob.mx%2Fsat&amp;rut=1">SAT</a><a class="result__snippet" href="x">El SAT recauda impuestos.</a>`,
        { status: 200 },
      );
    }) as typeof fetch;

    const plan = planQuery("¿Qué es el SAT en México hoy?", "search");
    const first = await retrieveSources("¿Qué es el SAT en México hoy?", plan);
    expect(first.sources[0]?.domain).toBe("gob.mx");
    expect(urls.some((url) => url.includes("models/gemini-3.5-flash-lite:generateContent"))).toBe(
      true,
    );
    expect(isCoolingDown("gemini")).toBe(true);

    urls.length = 0;
    await retrieveSources(
      "¿Dónde pago el ISR este mes?",
      planQuery("¿Dónde pago el ISR este mes?", "search"),
    );
    expect(urls.some((url) => url.includes(":generateContent"))).toBe(false);
  });

  test("a streaming answer follows the next provider when the first one fails", async () => {
    process.env["GROQ_API_KEY"] = "groq-test";
    process.env["GEMINI_API_KEY"] = "gemini-test";
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      if (String(input).includes("groq.com")) return new Response("limit", { status: 429 });
      const body = `data: ${JSON.stringify({ choices: [{ delta: { content: "Hola" } }] })}\n\ndata: ${JSON.stringify({ choices: [{ delta: { content: " México" } }] })}\n\ndata: [DONE]\n\n`;
      return new Response(body, { status: 200, headers: { "Content-Type": "text/event-stream" } });
    }) as typeof fetch;
    let text = "";
    const result = await streamWithFallback({
      tier: "fast",
      messages: [{ role: "user", content: "hola" }],
      onDelta: (delta) => {
        text += delta;
      },
    });
    expect(result.providerId).toBe("gemini");
    expect(text).toBe("Hola México");
  });
});

describe("answer text and regional sources", () => {
  test("tagged model output and a plain Spanish paragraph both become an answer", () => {
    const tagged = parseAnswer(
      "HEADLINE: El SAT recauda impuestos\n<PARAGRAPHS>\n- El SAT administra los impuestos federales en México [1].\n</PARAGRAPHS>\n<KEY_POINTS>\n- Es un órgano desconcentrado [1].\n</KEY_POINTS>\nHIGHLIGHT: Confirma la cifra en gob.mx\nAGREEMENT: high",
      "es",
    );
    expect(tagged.headline).toContain("SAT");
    expect(tagged.agreementLevel).toBe("high");
    expect(tagged.keyPoints[0]).toContain("[1]");

    const plain = parseAnswer(
      "El SAT es el organismo que recauda los impuestos federales en México.",
      "es",
    );
    expect(plain.headline.length).toBeGreaterThan(10);
    expect(plain.paragraphs[0]).toContain("México");
  });

  test("DuckDuckGo results prefer a Mexican source and unwrap redirect links", () => {
    const html = `
      <div class="web-result">
        <a class="result__a" href="https://duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.example.com%2Fguia&amp;rut=1">Guía general</a>
        <a class="result__snippet" href="x">Una explicación breve de impuestos.</a>
      </div>
      <div class="web-result">
        <a class="result__a" href="https://duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.gob.mx%2Fsat&amp;rut=1">SAT</a>
        <a class="result__snippet" href="x">El Servicio de Administración Tributaria de México.</a>
      </div>`;
    const sources = duckDuckGoSources(html, 4);
    expect(sources[0]?.domain).toBe("gob.mx");
    expect(sources[0]?.url).toBe("https://www.gob.mx/sat");
    expect(sources[1]?.domain).toBe("example.com");
    expect(
      preferRegionalSources([
        { domain: "example.com", rank: 1 },
        { domain: "sat.gob.mx", rank: 2 },
      ])[0]?.domain,
    ).toBe("sat.gob.mx");
  });
});
