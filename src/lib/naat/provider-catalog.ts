// Provider catalog verified 6 Dec 2026 against each vendor's docs.
// A provider is used only when its env key is set. GitHub Models shut down on
// 30 Jul 2026, so it is not listed. Mistral's free mode no longer includes API
// calls (prepaid or a paid plan). Cerebras offers trial credits, not a standing
// free allowance. Groq, Gemini and OpenRouter `:free` models are the free tiers.

export const PROVIDER_IDS = [
  "groq",
  "gemini",
  "cerebras",
  "deepseek",
  "openai",
  "mistral",
  "openrouter",
] as const;

export type ProviderId = (typeof PROVIDER_IDS)[number];
export type ProviderWire = "chat" | "responses";
export type ModelTier = "fast" | "strong";

export type ProviderModel = {
  id: string;
  wire: ProviderWire;
};

export type ProviderSpec = {
  id: ProviderId;
  label: string;
  envKey: string;
  /** Origin with no trailing slash. Chat calls append /chat/completions. */
  baseURL: string;
  models: Record<ModelTier, readonly ProviderModel[]>;
  fastRank: number;
  strongRank: number;
  perspectiveRank: number;
  timeoutMs: number;
  headers?: Record<string, string>;
};

// gemini-2.5-flash and gemini-2.5-flash-lite return 404 for new API keys
// ("no longer available to new users"). Grounding uses the same lite model
// that answers fast questions. A failure falls back to Brave, DuckDuckGo, then Wikipedia.
export const DEFAULT_GEMINI_GROUNDING_MODEL = "gemini-3.5-flash-lite";

export function geminiGroundingModel(env: NodeJS.ProcessEnv = process.env) {
  const configured = env["GEMINI_GROUNDING_MODEL"]?.trim();
  return configured || DEFAULT_GEMINI_GROUNDING_MODEL;
}

const OPENROUTER_HEADERS = {
  "HTTP-Referer": "https://naat.si",
  "X-Title": "Naat.si",
};

export const PROVIDERS: readonly ProviderSpec[] = [
  {
    id: "groq",
    label: "Groq",
    envKey: "GROQ_API_KEY",
    baseURL: "https://api.groq.com/openai/v1",
    models: {
      fast: [{ id: "openai/gpt-oss-20b", wire: "chat" }],
      strong: [{ id: "openai/gpt-oss-120b", wire: "chat" }],
    },
    fastRank: 0,
    strongRank: 3,
    perspectiveRank: 0,
    timeoutMs: 8_000,
  },
  {
    id: "gemini",
    label: "Google Gemini",
    envKey: "GEMINI_API_KEY",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
    models: {
      fast: [{ id: "gemini-3.5-flash-lite", wire: "chat" }],
      strong: [
        { id: "gemini-3.8-flash", wire: "chat" },
        { id: "gemini-3.5-flash-lite", wire: "chat" },
      ],
    },
    fastRank: 2,
    strongRank: 0,
    perspectiveRank: 1,
    timeoutMs: 14_000,
  },
  {
    id: "cerebras",
    label: "Cerebras",
    envKey: "CEREBRAS_API_KEY",
    baseURL: "https://api.cerebras.ai/v1",
    models: {
      fast: [{ id: "qwen-3.8-27b", wire: "chat" }],
      strong: [{ id: "gpt-oss-120b", wire: "chat" }],
    },
    fastRank: 1,
    strongRank: 4,
    perspectiveRank: 3,
    timeoutMs: 8_000,
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    envKey: "DEEPSEEK_API_KEY",
    baseURL: "https://api.deepseek.com",
    models: {
      fast: [{ id: "deepseek-flash", wire: "chat" }],
      strong: [{ id: "deepseek-flash", wire: "chat" }],
    },
    fastRank: 3,
    strongRank: 1,
    perspectiveRank: 2,
    timeoutMs: 14_000,
  },
  {
    id: "openai",
    label: "OpenAI",
    envKey: "OPENAI_API_KEY",
    baseURL: "https://api.openai.com/v1",
    models: {
      fast: [{ id: "gpt-4o-mini", wire: "chat" }],
      strong: [
        { id: "gpt-5.2", wire: "responses" },
        { id: "gpt-4o-mini", wire: "chat" },
      ],
    },
    fastRank: 4,
    strongRank: 2,
    perspectiveRank: 6,
    timeoutMs: 18_000,
  },
  {
    id: "mistral",
    label: "Mistral",
    envKey: "MISTRAL_API_KEY",
    baseURL: "https://api.mistral.ai/v1",
    models: {
      fast: [{ id: "mistral-small-latest", wire: "chat" }],
      strong: [{ id: "mistral-small-latest", wire: "chat" }],
    },
    fastRank: 5,
    strongRank: 5,
    perspectiveRank: 5,
    timeoutMs: 12_000,
  },
  {
    id: "openrouter",
    label: "OpenRouter",
    envKey: "OPENROUTER_API_KEY",
    baseURL: "https://openrouter.ai/api/v1",
    models: {
      fast: [
        { id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free", wire: "chat" },
        { id: "openrouter/free", wire: "chat" },
      ],
      strong: [
        { id: "nvidia/nemotron-3-ultra-550b-a55b:free", wire: "chat" },
        { id: "openrouter/free", wire: "chat" },
      ],
    },
    fastRank: 6,
    strongRank: 6,
    perspectiveRank: 4,
    timeoutMs: 12_000,
    headers: OPENROUTER_HEADERS,
  },
];

export function providerById(id: ProviderId) {
  const spec = PROVIDERS.find((provider) => provider.id === id);
  if (!spec) throw new Error(`unknown_provider_${id}`);
  return spec;
}

export function preferredProviderOrder(kind: ModelTier | "perspective"): ProviderId[] {
  const rank = kind === "fast" ? "fastRank" : kind === "strong" ? "strongRank" : "perspectiveRank";
  return [...PROVIDERS].sort((a, b) => a[rank] - b[rank]).map((provider) => provider.id);
}

export type ChatTurn = { role: "system" | "user" | "assistant"; content: string };

export function buildProviderRequest(
  spec: ProviderSpec,
  model: ProviderModel,
  messages: ChatTurn[],
  stream: boolean,
  maxTokens: number,
) {
  if (model.wire === "responses") {
    return {
      url: `${spec.baseURL}/responses`,
      body: {
        model: model.id,
        input: messages.map((message) => ({ role: message.role, content: message.content })),
        store: false,
        reasoning: { effort: "low" },
        max_output_tokens: maxTokens,
        ...(stream ? { stream: true } : {}),
      },
    };
  }

  const body: Record<string, unknown> = {
    model: model.id,
    messages,
    max_tokens: maxTokens,
    ...(stream ? { stream: true } : {}),
  };
  if (spec.id === "cerebras")
    body["reasoning_effort"] = model.id.startsWith("qwen") ? "none" : "low";
  if (spec.id === "groq") body["reasoning_effort"] = "low";
  if (spec.id === "deepseek") body["thinking"] = { type: "disabled" };
  if (spec.id === "openai" || spec.id === "mistral" || spec.id === "openrouter")
    body["temperature"] = 0.2;
  if (spec.id === "openrouter") {
    body["models"] =
      model.id === "openrouter/free"
        ? ["openrouter/free"]
        : [model.id, "baidu/ernie-5.5-flash-preview:free", "openrouter/free"];
  }
  return { url: `${spec.baseURL}/chat/completions`, body };
}
