import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpenCheck, FileText, Globe2, Layers, Search } from "lucide-react";
import { useState } from "react";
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

  function ask(value: string) {
    navigate({ to: "/buscar", search: { q: value, context: '' } });
  }

  return (
    <div className="w-full">
      <section className="relative isolate overflow-hidden">
        <img src={valley} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/80 to-background" />
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-5 pb-12 pt-10 text-center sm:px-6 sm:pb-16 sm:pt-14">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-verified" /> {es ? 'Búsqueda abierta · Beta' : 'Open search · Beta'}</p>
          <h1><span className="sr-only">Naat.si</span><NaatFullLockup className="max-w-56 sm:max-w-72" /></h1>
          <p className="mt-6 text-balance-tight font-display text-3xl font-semibold leading-tight sm:text-4xl">{t('home.headline')}</p>
          <p className="mt-4 max-w-xl text-balance-tight text-sm leading-relaxed text-muted-foreground sm:text-base">{es ? 'Fuentes de México y Latinoamérica. Distintas perspectivas de IA. Una respuesta con evidencia a la vista.' : 'Sources from Mexico and Latin America. Different AI perspectives. One answer with the evidence in view.'}</p>
          <div className="mt-7 w-full"><SearchBox value={question} onChange={setQuestion} onSubmit={ask} /></div>
          <p className="mt-3 text-xs text-muted-foreground">{es ? 'Sin cuenta. Las respuestas pueden contener errores.' : 'No account needed. Answers may contain errors.'}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1">
            {(es ? ['¿Cuál es el salario mínimo en México?', '¿Cómo funciona la energía solar?', 'Compara CDMX y Guadalajara para vivir'] : ['What is the minimum wage in Mexico?', 'How does solar energy work?', 'Compare Mexico City and Guadalajara']).map(example => <Button key={example} type="button" variant="link" onClick={() => ask(example)} className="h-auto max-w-full whitespace-normal py-2 text-xs text-muted-foreground"><ArrowRight className="shrink-0" />{example}</Button>)}
          </div>
        </div>
      </section>
      <section className="border-y border-border bg-card"><div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14"><div className="flex flex-wrap items-end justify-between gap-4"><h2 className="font-display text-2xl font-semibold">{es ? 'Una pregunta, distintas perspectivas.' : 'One question, different perspectives.'}</h2><span className="text-xs text-muted-foreground">{es ? 'Primero México. Después Latinoamérica.' : 'Mexico first. Then Latin America.'}</span></div><div className="mt-8 grid gap-7 md:grid-cols-3">{[{ icon: Search, title: es ? '01 / Buscar evidencia' : '01 / Find evidence', body: es ? 'Consultamos fuentes relevantes y priorizamos el contexto local.' : 'We consult relevant sources and prioritize local context.' }, { icon: Layers, title: es ? '02 / Comparar perspectivas' : '02 / Compare perspectives', body: es ? 'Los modelos disponibles analizan la misma evidencia de forma independiente.' : 'Available models analyze the same evidence independently.' }, { icon: BookOpenCheck, title: es ? '03 / Sintetizar con fuentes' : '03 / Synthesize with sources', body: es ? 'Recibes una respuesta que distingue coincidencias, diferencias e incertidumbre.' : 'Your answer distinguishes agreement, differences and uncertainty.' }].map(({ icon: Icon, title, body }) => <div key={title} className="border-t border-border pt-5"><Icon className="h-5 w-5 text-brand" /><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p></div>)}</div><div className="mt-10 border-t border-border pt-7"><ProviderTiles moreLabel={t('home.more')} /><p className="mt-4 text-center text-xs text-muted-foreground">{es ? 'Proveedores configurados. La disponibilidad de cada modelo se muestra en cada respuesta; no implica afiliación.' : 'Configured providers. Model availability is shown with each answer; no affiliation implied.'}</p></div></div></section>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16"><div className="grid gap-8 md:grid-cols-[1fr_1.5fr]"><div><Globe2 className="h-6 w-6 text-brand" /><h2 className="mt-4 text-2xl font-semibold">{es ? 'La evidencia, no las promesas.' : 'Evidence, not promises.'}</h2></div><div className="space-y-6"><div className="flex gap-4"><FileText className="mt-1 h-5 w-5 shrink-0 text-brand" /><div><h3 className="text-sm font-bold">{es ? 'Fuentes a la vista' : 'Sources in view'}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{es ? 'Puedes abrir las referencias y revisar qué respalda la respuesta. Si faltan fuentes, NAAT lo indica.' : 'Open the references to review what supports the answer. NAAT indicates when sources are missing.'}</p></div></div><div className="flex gap-4"><Layers className="mt-1 h-5 w-5 shrink-0 text-consensus" /><div><h3 className="text-sm font-bold">{es ? 'El consenso no garantiza la verdad' : 'Consensus does not guarantee truth'}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{es ? 'Varios modelos pueden compartir un error. Las respuestas no sustituyen asesoría médica, legal o financiera.' : 'Several models can share an error. Answers do not replace medical, legal or financial advice.'}</p></div></div></div></div><div className="mt-12 border-t border-border pt-10"><SubscribeBox /></div></section>
    </div>
  );
}
