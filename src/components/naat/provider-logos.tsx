import {
  siAnthropic,
  siGoogle,
  siMeta,
  siMistralai,
  siOpenaigym,
  siPerplexity,
  type SimpleIcon,
} from "simple-icons";
import { cn } from "@/lib/utils";

const PROVIDERS: Array<{ label: string; icon: SimpleIcon; className?: string }> = [
  { label: "OpenAI", icon: siOpenaigym },
  { label: "Google", icon: siGoogle, className: "text-google" },
  { label: "Anthropic", icon: siAnthropic },
  { label: "Meta", icon: siMeta, className: "text-meta" },
  { label: "Perplexity", icon: siPerplexity, className: "text-perplexity" },
  { label: "Mistral AI", icon: siMistralai, className: "text-mistral" },
];

function ProviderLogo({ label, icon, className }: (typeof PROVIDERS)[number]) {
  return (
    <span className={cn("flex items-center gap-2 text-foreground", className)} title={label}>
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
    <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4 sm:gap-x-10">
      {PROVIDERS.map((provider) => (
        <ProviderLogo key={provider.label} {...provider} />
      ))}
    </div>
  );
}