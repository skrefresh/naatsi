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
    <div className="mx-auto w-full max-w-3xl px-4 pb-10 pt-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">{t("how.title")}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{t("how.sub")}</p>

      <ol className="mt-10 space-y-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="flex gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">
              {index + 1}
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
        className="mt-10 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        {t("search.button")}
      </Link>
    </div>
  );
}
