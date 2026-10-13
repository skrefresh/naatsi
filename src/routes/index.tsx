import { ClientOnly, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpenCheck, FileText, Globe2, Layers, Search } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { useHomeMotion } from "@/hooks/use-home-motion";
const LiveGlobe = lazy(() => import("@/components/naat/live-globe"));
import valley from "@/assets/naat-valley-hero.jpg";
import { NaatFullLockup } from "@/components/naat/logo";
import { ProviderTiles } from "@/components/naat/provider-logos";
import { SearchBox } from "@/components/naat/search-box";
import { SubscribeBox } from "@/components/naat/subscribe-box";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Naat.si — Una pregunta. Todas las inteligencias. Una respuesta." },
      {
        name: "description",
        content:
          "Haz una pregunta y Naat.si busca primero en fuentes de México y Latinoamérica, compara varias inteligencias artificiales y te da una respuesta de consenso con fuentes.",
      },
      { property: "og:title", content: "Naat.si — Una pregunta. Todas las inteligencias. Una respuesta." },
      {
        property: "og:description",
        content:
          "Haz una pregunta y Naat.si busca primero en fuentes de México y Latinoamérica, compara varias inteligencias artificiales y te da una respuesta de consenso con fuentes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const es = locale === 'es';
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const motion = useHomeMotion();

  function ask(value: string) {
    navigate({ to: "/buscar", search: { q: value, context: '' } });
  }

  return (
    <div ref={motion} className="living-home w-full">
      <div className="reading-progress" aria-hidden="true" />
      <section className="living-hero relative isolate overflow-hidden">
        <div className="hero-topline mx-auto flex max-w-6xl items-center justify-between px-5 pt-8 text-xs sm:px-6">
          <span className="flex items-center gap-2"><span className="earth-status" />{es ? 'INTELIGENCIA UNIFICADA' : 'UNIFIED INTELLIGENCE'}</span>
          <span className="text-muted-foreground">{es ? 'Búsqueda abierta · Beta' : 'Open search · Beta'}</span>
        </div>
        <div className="hero-orbit" aria-hidden="true" />
        <div className="hero-globe-layer">
          <ClientOnly fallback={<div className="globe-loading" />}><Suspense fallback={<div className="globe-loading" />}><LiveGlobe es={es} /></Suspense></ClientOnly>
        </div>
        <div className="hero-copy pointer-events-none relative z-10 mx-auto max-w-6xl px-5 pb-10 pt-10 sm:px-6 sm:pt-14">
          <div className="hero-copy-inner">
            <h1 className="pointer-events-auto"><span className="sr-only">Naat.si</span><NaatFullLockup className="hero-brand max-w-44 sm:max-w-52" /></h1>
            <h2 className="hero-headline mt-7 font-display font-semibold">
              <span>{es ? 'Una pregunta.' : 'One question.'}</span>
              <span>{es ? 'Todas las inteligencias.' : 'All intelligences.'}</span>
              <span className="text-accent">{es ? 'Una respuesta.' : 'One answer.'}</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">{es ? 'Busca información, compara perspectivas de IA y descubre respuestas respaldadas por fuentes de México y Latinoamérica.' : 'Find information, compare AI perspectives and discover answers backed by sources from Mexico and Latin America.'}</p>
            <div className="hero-search pointer-events-auto mt-7"><SearchBox value={question} onChange={setQuestion} onSubmit={ask} /></div>
            <p className="mt-3 text-xs text-muted-foreground">{es ? 'Sin cuenta. Las respuestas pueden contener errores.' : 'No account needed. Answers may contain errors.'}</p>
            <div className="pointer-events-auto mt-5 flex flex-wrap gap-x-3 gap-y-1">
              {(es ? ['¿Cuál es el salario mínimo en México?', '¿Cómo funciona la energía solar?'] : ['What is the minimum wage in Mexico?', 'How does solar energy work?']).map(example => <Button key={example} type="button" variant="link" onClick={() => ask(example)} className="h-auto max-w-full whitespace-normal px-0 py-2 text-xs text-muted-foreground"><ArrowRight className="shrink-0" />{example}</Button>)}
            </div>
          </div>
        </div>
        <div className="hero-providers relative z-10 mx-auto max-w-6xl border-t border-border px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center"><p className="shrink-0 text-xs text-muted-foreground">{es ? 'Distintas perspectivas.
Una sola plataforma.' : 'Different perspectives.
One platform.'}</p><div className="flex-1"><ProviderTiles moreLabel={t('home.more')} /></div><span className="text-xs text-muted-foreground">{es ? 'Disponibilidad según respuesta' : 'Availability per answer'}</span></div>
        </div>
      </section>
      <section data-reveal className="border-y border-border bg-card"><div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14"><div className="flex flex-wrap items-end justify-between gap-4"><h2 className="font-display text-2xl font-semibold">{es ? 'Una pregunta, distintas perspectivas.' : 'One question, different perspectives.'}</h2><span className="text-xs text-muted-foreground">{es ? 'Primero México. Después Latinoamérica.' : 'Mexico first. Then Latin America.'}</span></div><div className="mt-8 grid gap-7 md:grid-cols-3">{[{ icon: Search, title: es ? '01 / Buscar evidencia' : '01 / Find evidence', body: es ? 'Consultamos fuentes relevantes y priorizamos el contexto local.' : 'We consult relevant sources and prioritize local context.' }, { icon: Layers, title: es ? '02 / Comparar perspectivas' : '02 / Compare perspectives', body: es ? 'Los modelos disponibles analizan la misma evidencia de forma independiente.' : 'Available models analyze the same evidence independently.' }, { icon: BookOpenCheck, title: es ? '03 / Sintetizar con fuentes' : '03 / Synthesize with sources', body: es ? 'Recibes una respuesta que distingue coincidencias, diferencias e incertidumbre.' : 'Your answer distinguishes agreement, differences and uncertainty.' }].map(({ icon: Icon, title, body }) => <div key={title} className="process-step border-t border-border pt-5"><Icon className="h-5 w-5 text-brand" /><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p></div>)}</div><div className="mt-10 border-t border-border pt-7"><ProviderTiles moreLabel={t('home.more')} /><p className="mt-4 text-center text-xs text-muted-foreground">{es ? 'Proveedores configurados. La disponibilidad de cada modelo se muestra en cada respuesta; no implica afiliación.' : 'Configured providers. Model availability is shown with each answer; no affiliation implied.'}</p></div></div></section>
      <section data-reveal className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16"><div className="grid gap-8 md:grid-cols-[1fr_1.5fr]"><div><Globe2 className="h-6 w-6 text-brand" /><h2 className="mt-4 text-2xl font-semibold">{es ? 'La evidencia, no las promesas.' : 'Evidence, not promises.'}</h2></div><div className="space-y-6"><div className="flex gap-4"><FileText className="mt-1 h-5 w-5 shrink-0 text-brand" /><div><h3 className="text-sm font-bold">{es ? 'Fuentes a la vista' : 'Sources in view'}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{es ? 'Puedes abrir las referencias y revisar qué respalda la respuesta. Si faltan fuentes, NAAT lo indica.' : 'Open the references to review what supports the answer. NAAT indicates when sources are missing.'}</p></div></div><div className="flex gap-4"><Layers className="mt-1 h-5 w-5 shrink-0 text-consensus" /><div><h3 className="text-sm font-bold">{es ? 'El consenso no garantiza la verdad' : 'Consensus does not guarantee truth'}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{es ? 'Varios modelos pueden compartir un error. Las respuestas no sustituyen asesoría médica, legal o financiera.' : 'Several models can share an error. Answers do not replace medical, legal or financial advice.'}</p></div></div></div></div></section>
      <section className="signup-landscape relative isolate overflow-hidden border-t border-border">
        <img src={valley} alt="" aria-hidden="true" className="signup-image absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-background/85" />
        <div data-reveal className="mx-auto max-w-3xl px-5 py-14 sm:px-6 sm:py-20"><SubscribeBox /></div>
      </section>
    </div>
  );
}
