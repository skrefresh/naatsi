import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { ArrowRight, Search, Globe2, Layers, ScanLine, BookOpenCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProviderTiles } from "@/components/naat/provider-logos";

export const Route = createFileRoute("/como-funciona")({
  staticData: { sitemap: true },
  head: () => ({
    links: [{ rel: "canonical", href: "https://naatsi.lovable.app/como-funciona" }],
    meta: [
      { property: "og:url", content: "https://naatsi.lovable.app/como-funciona" },
      { title: "Cómo funciona Naat.si — búsqueda, comparación y respuesta" },
      {
        name: "description",
        content:
          "Cómo Naat.si busca fuentes, compara las perspectivas de IA disponibles y sintetiza una respuesta. Conoce sus límites y cómo revisar las referencias.",
      },
      { property: "og:title", content: "Cómo funciona Naat.si" },
      {
        property: "og:description",
        content:
          "Preguntar, buscar, comparar, contrastar y responder: conoce las fuentes disponibles, los límites de la IA y cómo revisar una respuesta.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HowItWorks,
});

const steps: Array<{ title: TranslationKey; body: TranslationKey }> = [
  { title: "how.1.title", body: "how.1.body" },
  { title: "how.2.title", body: "how.2.body" },
  { title: "how.3.title", body: "how.3.body" },
  { title: "how.4.title", body: "how.4.body" },
  { title: "how.5.title", body: "how.5.body" },
];

function HowItWorks() {
  const { t, locale } = useI18n();
  const icons = [Search, Globe2, Layers, ScanLine, BookOpenCheck];

  return (
    <div className="naat-doc">
      <div>
        <p className="naat-kicker">{locale === "es" ? "El proceso" : "The process"}</p>
        <h1 className="font-display">{t("how.title")}</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
          {t("how.sub")}
        </p>
        <div className="mt-10 flex max-w-2xl items-center gap-3" aria-hidden="true">
          {icons.map((Icon, i) => (
            <div key={i} className="flex flex-1 items-center gap-3">
              <Icon className="h-5 w-5 shrink-0 text-brand" />
              {i < 4 && <span className="journey-flow-line" />}
            </div>
          ))}
        </div>
      </div>

      <ol className="mt-6">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="process-step grid gap-5 border-b border-border py-9 sm:grid-cols-[7rem_1fr] md:grid-cols-[7rem_1fr_1fr]"
          >
            <span className="journey-number">0{index + 1}</span>
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">{t(step.title)}</h2>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{t(step.body)}</p>
          </li>
        ))}
      </ol>

      <div className="mt-12 grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div>
          <ProviderTiles moreLabel="" />
          <p className="mt-4 text-xs text-muted-foreground">
            {locale === "es"
              ? "La disponibilidad de cada proveedor se indica en tu respuesta."
              : "Each provider’s availability is shown in your answer."}
          </p>
        </div>
        <Button
          asChild
          className="bg-search-action text-search-action-foreground hover:bg-search-action/85"
        >
          <Link to="/buscar" search={{ q: "", context: "" }}>
            {t("search.button")}
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
