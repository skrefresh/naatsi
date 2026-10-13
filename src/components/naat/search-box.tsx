import { ArrowRight, LoaderCircle, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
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
          "group flex items-center gap-2 border border-border bg-card transition-all",
          "focus-within:border-foreground focus-within:shadow-focus",
          large ? "rounded-lg p-2 pl-4 sm:pl-5" : "rounded-md p-2 pl-3",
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
          disabled={busy}
          autoFocus={autoFocus}
          aria-label={t("search.placeholder")}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
            large ? "text-base sm:text-lg" : "text-sm",
          )}
        />
        <Button
          type="submit"
          disabled={busy}
          className={cn(
            "shrink-0 bg-search-action text-search-action-foreground hover:bg-search-action/85",
            large ? "h-11 px-3 sm:h-12 sm:px-4" : "h-11 px-3 text-xs",
          )}
        >
          <span className="hidden sm:inline">{t("search.button")}</span>
          <span className="sr-only sm:hidden">{t("search.button")}</span>
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>
      {error && <p role="alert" className="mt-2 pl-4 text-sm text-destructive">{error}</p>}
    </form>
  );
}
