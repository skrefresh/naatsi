import { ArrowUp, Globe2, Layers } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from "@/components/ai-elements/prompt-input";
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
  onStop,
}: {
  value: string;
  onChange: (next: string) => void;
  onSubmit: (question: string) => void;
  size?: "lg" | "sm";
  busy?: boolean;
  autoFocus?: boolean;
  onStop?: () => void;
}) {
  const { t, locale } = useI18n();
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (autoFocus && !busy && !document.querySelector('[role="dialog"]')) input.current?.focus(); }, [autoFocus, busy]);

  function handleSubmit() {
    if (busy) return;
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
    <div className="w-full">
      <PromptInput onSubmit={handleSubmit} className="naat-composer">
        <PromptInputTextarea
          ref={input}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={t("search.placeholder")}
          maxLength={MAX_QUESTION_LENGTH}
          autoFocus={autoFocus}
          aria-label={t("search.placeholder")}
          className={cn(
            "min-w-0 bg-transparent px-5 text-base leading-relaxed text-foreground placeholder:text-muted-foreground",
            large ? "min-h-24" : "min-h-16",
          )}
        />
        <PromptInputFooter className="px-4 pb-4">
          <div className="flex items-center gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><Globe2 className="h-3.5 w-3.5" />{locale === 'es' ? 'Fuentes web' : 'Web sources'}</span><span className="flex items-center gap-1.5"><Layers className="h-3.5 w-3.5" />{locale === 'es' ? 'Consenso IA' : 'AI consensus'}</span></div>
          <PromptInputSubmit status={busy ? 'submitted' : 'ready'} {...(onStop ? { onStop } : {})} aria-label={busy && onStop ? (locale === 'es' ? 'Detener' : 'Stop') : t('search.button')} title={t('search.button')} disabled={busy ? !onStop : value.trim().length < 3} className="size-9 rounded-full bg-primary text-primary-foreground">{!busy && <ArrowUp className="h-4 w-4" />}</PromptInputSubmit>
        </PromptInputFooter>
      </PromptInput>
      {error && <p role="alert" className="mt-2 pl-4 text-sm text-destructive">{error}</p>}
    </div>
  );
}
