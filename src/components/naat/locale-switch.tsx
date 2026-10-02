import { useI18n, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const locales: Locale[] = ["es", "en"];

export function LocaleSwitch() {
  const { locale, setLocale } = useI18n();

  return (
    <div className="inline-flex items-center gap-1" aria-label="Language">
      {locales.map((option) => (
        <Button
          key={option}
          type="button"
          onClick={() => setLocale(option)}
          aria-pressed={locale === option}
          variant="ghost"
          size="sm"
          className={cn("h-8 px-2 text-xs uppercase", locale !== option && "text-muted-foreground")}
        >
          {option}
        </Button>
      ))}
    </div>
  );
}
