import { createFileRoute } from "@tanstack/react-router";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, Globe2 } from 'lucide-react';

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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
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
  const { t, locale } = useI18n();

  return (
    <div className="journey-page mx-auto w-full max-w-6xl px-5 pb-20 pt-12 sm:px-6 sm:pt-20">
      <div className="page-intro"><p className="page-eyebrow">
        {t("about.title")}
      </p>
      <h1 className="mt-4 max-w-2xl text-balance-tight font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl">
        {t("about.headline")}
      </h1>
      <div className="mt-8 flex items-center gap-3 text-sm text-brand"><Globe2 className="h-5 w-5" />{locale === 'es' ? 'México primero. Latinoamérica después. Perspectiva global.' : 'Mexico first. Latin America next. A global perspective.'}</div></div>

      <div className="mt-6 grid gap-x-14 md:grid-cols-2">
        {blocks.map((block, i) => (
          <section key={block.title} className="process-step border-b border-border py-9">
            <span className="mb-4 block text-xs text-brand">0{i + 1}</span>
            <h2 className="font-display text-lg font-bold text-foreground">{t(block.title)}</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">{t(block.body)}</p>
          </section>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-6"><a href="mailto:hola@naat.si" className="flex items-center gap-3 text-muted-foreground">hola@naat.si<ArrowUpRight className="h-4 w-4 text-brand" /></a><Button asChild variant="outline"><Link to="/como-funciona">{t('nav.how')}<ArrowUpRight className="h-4 w-4" /></Link></Button></div>
    </div>
  );
}
