import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n, type TranslationKey } from "@/lib/i18n";

export const Route = createFileRoute("/como-funciona")({
  head: () => ({
    meta: [
      { title: "Cómo funciona Naat.si — búsqueda, comparación y respuesta" },
      {
        name: "description",
        content:
          "Cinco pasos: preguntas, Naat busca fuentes, varias inteligencias comparan la evidencia, Naat verifica y responde con citas.",
      },
      { property: "og:title", content: "Cómo funciona Naat.si" },
      {
        property: "og:description",
        content: "Preguntar, buscar, comparar, verificar y responder: así llega Naat a una sola respuesta.",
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
  const { t } = useI18n();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-10 pt-16 sm:px-6 sm:pt-24">
      <h1 className="font-display text-4xl font-bold text-foreground sm:text-5xl">{t("how.title")}</h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{t("how.sub")}</p>

      <ol className="mt-14 border-t border-border">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="grid gap-3 border-b border-border py-7 sm:grid-cols-[4rem_1fr]"
          >
            <span className="font-display text-sm font-bold text-brand">
              0{index + 1}
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">{t(step.title)}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t(step.body)}</p>
            </div>
          </li>
        ))}
      </ol>

      <Link
        to="/"
        className="mt-10 inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        {t("search.button")}
      </Link>
    </div>
  );
}
