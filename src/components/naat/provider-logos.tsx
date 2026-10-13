import {
  siAnthropic,
  siGoogle,
  siMeta,
  siMistralai,
  siOpenaigym,
  siPerplexity,
  siDeepseek,
  siOpenrouter,
  type SimpleIcon,
} from "simple-icons";
const PROVIDERS: Array<{ label: string; icon: SimpleIcon }> = [
  { label: "OpenAI", icon: siOpenaigym },
  { label: "Google", icon: siGoogle },
  { label: "Anthropic", icon: siAnthropic },
  { label: "Meta", icon: siMeta },
  { label: "Perplexity", icon: siPerplexity },
  { label: "Mistral AI", icon: siMistralai },
];

function ProviderLogo({ label, icon }: (typeof PROVIDERS)[number]) {
  return (
    <span className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground" title={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 shrink-0 fill-current sm:h-7 sm:w-7">
        <path d={icon.path} />
      </svg>
      <span className="hidden text-sm font-bold lg:inline">{label}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function ProviderLogos() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:gap-x-12">
      {PROVIDERS.map((provider) => (
        <ProviderLogo key={provider.label} {...provider} />
      ))}
    </div>
  );
}
// Card-style tiles (logo + name + maker) for the homepage provider row.
const TILES: Array<{ name: string; maker: string; icon: SimpleIcon }> = [
  { name: "OpenAI", maker: "GPT", icon: siOpenaigym },
  { name: "Gemini", maker: "Google", icon: siGoogle },
  { name: "DeepSeek", maker: "DeepSeek", icon: siDeepseek },
  { name: "OpenRouter", maker: "Llama", icon: siOpenrouter },
];

export function ProviderTiles({ moreLabel: _moreLabel }: { moreLabel: string }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {TILES.map((tile) => (
        <div key={tile.name} className="flex items-center justify-center gap-3 px-2 py-3">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8 fill-foreground">
            <path d={tile.icon.path} />
          </svg>
          <span className="text-left"><span className="block font-display text-sm font-bold text-foreground">{tile.name}</span><span className="block text-xs text-muted-foreground">{tile.maker}</span></span>
        </div>
      ))}
    </div>
  );
}
