import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const steps: TranslationKey[] = [
  "status.step.analyze",
  "status.step.sources",
  "status.step.compare",
  "status.step.perspectives",
  "status.step.answer",
];

/** Elegant progressive status while the pipeline runs. */
export function ResearchStatus({ done = false }: { done?: boolean }) {
  const { t } = useI18n();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (done) return;
    const timer = window.setInterval(() => {
      setActive((current) => Math.min(current + 1, steps.length - 1));
    }, 900);
    return () => window.clearInterval(timer);
  }, [done]);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <p className="font-display text-sm font-semibold tracking-wide text-muted-foreground">
        {t("status.title")}
      </p>
      <ul className="mt-4 space-y-3">
        {steps.map((step, index) => {
          const complete = done || index < active;
          const current = !done && index === active;
          return (
            <li key={step} className="flex items-center gap-3">
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                  complete && "border-verified bg-verified-soft text-verified",
                  current && "border-brand bg-brand-soft text-brand",
                  !complete && !current && "border-border text-muted-foreground",
                )}
              >
                {complete ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      current ? "animate-pulse bg-brand" : "bg-border",
                    )}
                  />
                )}
              </span>
              <span
                className={cn(
                  "text-sm transition-colors",
                  complete || current ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {t(step)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function AnswerSkeleton() {
  return (
    <div className="mt-6 space-y-3" aria-hidden="true">
      <div className="h-6 w-2/3 animate-pulse rounded-full bg-secondary" />
      <div className="h-4 w-full animate-pulse rounded-full bg-secondary" />
      <div className="h-4 w-11/12 animate-pulse rounded-full bg-secondary" />
      <div className="h-4 w-4/5 animate-pulse rounded-full bg-secondary" />
    </div>
  );
}
