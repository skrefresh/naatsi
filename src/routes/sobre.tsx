import { createFileRoute } from "@tanstack/react-router";
import { useI18n, type TranslationKey } from "@/lib/i18n";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre Naat.si — una nueva forma de buscar y entender" },
      {
        name: "description",
        content:
          "Naat.si combina búsqueda web y varias inteligencias artificiales en una sola respuesta, con fuentes y perspectivas a la vista.",
      },
      { property: "og:title", content: "Sobre Naat.si" },
      {
        property: "og:description",
        content: "Nuestra misión, cómo trabajamos y por qué mostramos siempre las fuentes y las diferencias.",
      },
    ],
  }),
  component: About,
});

const blocks: Array<{ title: TranslationKey; body: TranslationKey }> = [
  { title: "about.mission.title", body: "about.mission.body" },
  { title: "about.how.title", body: "about.how.body" },
  { title: "about.transparency.title", body: "about.transparency.body" },
  { title: "about.sources.title", body: "about.sources.body" },
  { title: "about.perspectives.title", body: "about.perspectives.body" },
  { title: "about.future.title", body: "about.future.body" },
];

function About() {
  const { t } = useI18n();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-10 pt-14 sm:px-6">
      <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {t("about.title")}
      </p>
      <h1 className="mt-3 max-w-2xl text-balance-tight font-display text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
        {t("about.headline")}
      </h1>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {blocks.map((block) => (
          <section key={block.title} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-lg font-bold text-foreground">{t(block.title)}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t(block.body)}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
