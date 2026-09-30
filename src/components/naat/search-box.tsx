import { ArrowRight, Mic, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useI18n } from "@/lib/i18n";
import { MAX_QUESTION_LENGTH } from "@/lib/naat/types";
import { cn } from "@/lib/utils";

export function SearchBox({
  value,
  onChange,
  onSubmit,
  size = "lg",
  busy = false,
  autoFocus = false,
}: {
  value: string;
  onChange: (next: string) => void;
  onSubmit: (question: string) => void;
  size?: "lg" | "sm";
  busy?: boolean;
  autoFocus?: boolean;
}) {
  const { t } = useI18n();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const question = value.trim();
    if (question.length < 3) {
      setError(t("search.empty"));
      return;
    }
    if (question.length > MAX_QUESTION_LENGTH) {
      setError(t("search.maxlength"));
      return;
    }
    setError(null);
    onSubmit(question);
  }

  const large = size === "lg";

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div
        className={cn(
          "group flex items-center gap-2 rounded-full border border-card/90 bg-card/95 shadow-lift backdrop-blur transition-all",
          "focus-within:border-brand focus-within:shadow-focus",
          large ? "px-4 py-2.5 sm:px-5 sm:py-3" : "px-3 py-2",
        )}
      >
        <Search
          className={cn("shrink-0 text-muted-foreground", large ? "h-5 w-5" : "h-4 w-4")}
          aria-hidden="true"
        />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={t("search.placeholder")}
          maxLength={MAX_QUESTION_LENGTH}
          autoFocus={autoFocus}
          aria-label={t("search.placeholder")}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
            large ? "text-base sm:text-lg" : "text-sm",
          )}
        />
        <button
          type="button"
          title={t("search.voice")}
          aria-label={t("search.voice")}
          className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:inline-flex"
        >
          <Mic className="h-4 w-4" />
        </button>
        <button
          type="submit"
          disabled={busy}
          className={cn(
            "inline-flex shrink-0 items-center gap-2 rounded-full bg-search-action font-semibold text-search-action-foreground shadow-soft transition-transform hover:scale-[1.02] disabled:opacity-60",
            large ? "h-11 w-11 justify-center text-sm sm:h-12 sm:w-12" : "px-3 py-2 text-xs",
          )}
        >
          <span className={large ? "sr-only" : "hidden md:inline"}>{t("search.button")}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      {error && <p className="mt-2 pl-4 text-sm text-destructive">{error}</p>}
    </form>
  );
}
