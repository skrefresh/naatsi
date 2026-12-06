import { ClientOnly, createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  FileText,
  Globe2,
  Layers,
  Search,
} from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useHomeMotion } from "@/hooks/use-home-motion";
const LiveGlobe = lazy(() => import("@/components/naat/live-globe"));
import valley from "@/assets/naat-valley-hero.webp";
import { ProviderTiles } from "@/components/naat/provider-logos";
import { SearchBox } from "@/components/naat/search-box";
import { SubscribeBox } from "@/components/naat/subscribe-box";
import { useAccount } from "@/components/naat/account-provider";
import { createConversation } from "@/lib/conversations.functions";
import { conversationErrorMessage } from "@/lib/conversation-errors";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": "https://naatsi.lovable.app/#website",
          name: "Naat.si",
          url: "https://naatsi.lovable.app/",
          inLanguage: "es",
          description:
            "Buscador de IA que compara las perspectivas disponibles y muestra las fuentes encontradas, con enfoque en México y Latinoamérica.",
        }),
      },
    ],
    links: [{ rel: "canonical", href: "https://naatsi.lovable.app/" }],
    meta: [
      { property: "og:url", content: "https://naatsi.lovable.app/" },
      { title: "Naat.si — Buscador de IA en español con fuentes" },
      {
        name: "description",
        content:
          "Busca en español con Naat.si: compara las perspectivas de IA disponibles y consulta las fuentes encontradas, con enfoque en México y Latinoamérica.",
      },
      { property: "og:title", content: "Naat.si — Buscador de IA en español con fuentes" },
      {
        property: "og:description",
        content:
          "Busca en español con Naat.si: compara las perspectivas de IA disponibles y consulta las fuentes encontradas, con enfoque en México y Latinoamérica.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const es = locale === "es";
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const motion = useHomeMotion();
  const account = useAccount();
  const create = useServerFn(createConversation);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showGlobe, setShowGlobe] = useState(false);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;
    const enable = () => setShowGlobe(wide.matches && !reduce.matches && !saveData);
    enable();
    wide.addEventListener("change", enable);
    return () => wide.removeEventListener("change", enable);
  }, []);

  async function ask(value: string) {
    if (busy) return;
    if (!account.user) {
      navigate({ to: "/buscar", search: { q: value, context: "" } });
      return;
    }
    setBusy(true);
    setError("");
    try {
      const thread = await create();
      await navigate({
        to: "/conversaciones/$id",
        params: { id: thread.id },
        search: { q: value },
      });
    } catch (error) {
      setError(conversationErrorMessage(error, es));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={motion} className="living-home w-full">
      <div className="reading-progress" aria-hidden="true" />
      <section className="living-hero relative isolate overflow-hidden">
        <div className="hero-topline mx-auto flex max-w-6xl items-center justify-between px-5 pt-8 text-xs sm:px-6">
          <span className="flex items-center gap-2">
            <span className="earth-status" />
            {es ? "INTELIGENCIA UNIFICADA" : "UNIFIED INTELLIGENCE"}
          </span>
          <span className="text-muted-foreground">
            {es ? "Búsqueda abierta · Beta" : "Open search · Beta"}
          </span>
        </div>
        <div className="hero-orbit" aria-hidden="true" />
        {showGlobe && (
          <div className="hero-globe-layer">
            <ClientOnly fallback={<div className="globe-loading" />}>
              <Suspense fallback={<div className="globe-loading" />}>
                <LiveGlobe es={es} />
              </Suspense>
            </ClientOnly>
          </div>
        )}
        <div className="hero-copy pointer-events-none relative z-10 mx-auto max-w-6xl px-5 pb-10 pt-8 sm:px-6 sm:pt-12">
          <div className="hero-copy-inner">
            <p className="pointer-events-auto page-eyebrow">
              {es ? "México y Latinoamérica" : "Mexico and Latin America"}
            </p>
            <h1 className="hero-headline mt-6 font-display font-semibold">
              <span>{es ? "Varias mentes." : "Several minds."}</span>
              <span>{es ? "Una sola respuesta." : "One answer."}</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {es
                ? "Naat deja que cada modelo busque por su cuenta. Ves las fuentes en cuanto aparecen, y las voces se acercan hasta quedar en una respuesta que dice dónde coinciden, dónde no, y qué sigue incierto."
                : "Naat lets each model search on its own. Sources appear as soon as they exist, and the voices draw together into one answer that shows agreement, disagreement and what is still uncertain."}
            </p>
            <div className="hero-search pointer-events-auto mt-7">
              <SearchBox value={question} onChange={setQuestion} onSubmit={ask} busy={busy} />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              {es
                ? "Sin cuenta. Las respuestas pueden contener errores."
                : "No account needed. Answers may contain errors."}
            </p>
            <div className="pointer-events-auto mt-5 flex flex-wrap gap-x-3 gap-y-1">
              {(es
                ? ["¿Cuál es el salario mínimo en México?", "¿Cómo funciona la energía solar?"]
                : ["What is the minimum wage in Mexico?", "How does solar energy work?"]
              ).map((example) => (
                <Button
                  key={example}
                  type="button"
                  variant="link"
                  onClick={() => ask(example)}
                  className="h-auto max-w-full whitespace-normal px-0 py-2 text-xs text-muted-foreground"
                >
                  <ArrowRight className="shrink-0" />
                  {example}
                </Button>
              ))}
            </div>
            {error && (
              <p role="alert" className="mt-3 text-destructive">
                {error}
              </p>
            )}
          </div>
        </div>
        <div className="hero-providers relative z-10 mx-auto max-w-6xl border-t border-border px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <p className="shrink-0 text-xs text-muted-foreground">
              {es
                ? "Distintas perspectivas. Una sola plataforma."
                : "Different perspectives. One platform."}
            </p>
            <div className="flex-1">
              <ProviderTiles moreLabel={t("home.more")} />
            </div>
            <span className="text-xs text-muted-foreground">
              {es ? "Disponibilidad según respuesta" : "Availability per answer"}
            </span>
          </div>
        </div>
      </section>
      <section data-reveal className="border-y border-border bg-card/35">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20">
          <p className="page-eyebrow">
            {es ? "DE LA PREGUNTA A LA EVIDENCIA" : "FROM QUESTION TO EVIDENCE"}
          </p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-lg font-display text-3xl font-semibold">
              {es
                ? "Una pregunta, distintas perspectivas."
                : "One question, different perspectives."}
            </h2>
            <Button variant="link" asChild className="px-0 text-brand">
              <Link to="/como-funciona">
                {t("nav.how")}
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: es ? "01 / Buscar evidencia" : "01 / Find evidence",
                body: es
                  ? "Consultamos fuentes relevantes y priorizamos el contexto local."
                  : "We consult relevant sources and prioritize local context.",
              },
              {
                icon: Layers,
                title: es ? "02 / Comparar perspectivas" : "02 / Compare perspectives",
                body: es
                  ? "Los modelos disponibles analizan la misma evidencia de forma independiente."
                  : "Available models analyze the same evidence independently.",
              },
              {
                icon: BookOpenCheck,
                title: es ? "03 / Sintetizar con fuentes" : "03 / Synthesize with sources",
                body: es
                  ? "Recibes una respuesta que distingue coincidencias, diferencias e incertidumbre."
                  : "Your answer distinguishes agreement, differences and uncertainty.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="process-step border-t border-border pt-6">
                <Icon className="h-6 w-6 text-brand" />
                <h3 className="mt-6 text-base font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section data-reveal className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="page-eyebrow">{es ? "SIGUE TU CURIOSIDAD" : "FOLLOW YOUR CURIOSITY"}</p>
            <h2 className="max-w-sm text-3xl font-semibold">
              {es
                ? "Las mejores respuestas empiezan con una pregunta."
                : "Better answers start with a question."}
            </h2>
          </div>
          <div className="grid gap-x-8 sm:grid-cols-2">
            {(es
              ? [
                  "¿Qué es la inflación en México?",
                  "¿Cómo funciona la energía solar?",
                  "¿Qué derechos tengo como trabajador?",
                  "¿Cómo empezar un pequeño negocio?",
                ]
              : [
                  "What is inflation in Mexico?",
                  "How does solar energy work?",
                  "What rights do workers have in Mexico?",
                  "How do I start a small business?",
                ]
            ).map((example) => (
              <Button
                key={example}
                variant="ghost"
                className="explore-question"
                onClick={() => ask(example)}
              >
                {example}
                <ArrowUpRight className="h-5 w-5 shrink-0 text-brand" />
              </Button>
            ))}
          </div>
        </div>
      </section>
      <section data-reveal className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-8 md:grid-cols-[1fr_1.5fr]">
          <div>
            <Globe2 className="h-6 w-6 text-brand" />
            <h2 className="mt-4 text-2xl font-semibold">
              {es ? "La evidencia, no las promesas." : "Evidence, not promises."}
            </h2>
          </div>
          <div className="space-y-6">
            <div className="flex gap-4">
              <FileText className="mt-1 h-5 w-5 shrink-0 text-brand" />
              <div>
                <h3 className="text-sm font-bold">
                  {es ? "Fuentes a la vista" : "Sources in view"}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {es
                    ? "Puedes abrir las referencias y revisar qué respalda la respuesta. Si faltan fuentes, NAAT lo indica."
                    : "Open the references to review what supports the answer. NAAT indicates when sources are missing."}
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <Layers className="mt-1 h-5 w-5 shrink-0 text-consensus" />
              <div>
                <h3 className="text-sm font-bold">
                  {es ? "El consenso no garantiza la verdad" : "Consensus does not guarantee truth"}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {es
                    ? "Varios modelos pueden compartir un error. Las respuestas no sustituyen asesoría médica, legal o financiera."
                    : "Several models can share an error. Answers do not replace medical, legal or financial advice."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="signup-landscape relative isolate overflow-hidden border-t border-border">
        <img
          src={valley}
          alt=""
          aria-hidden="true"
          width={1280}
          height={726}
          decoding="async"
          loading="lazy"
          className="signup-image absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-background/85" />
        <div data-reveal className="mx-auto max-w-3xl px-5 py-14 sm:px-6 sm:py-20">
          <SubscribeBox />
        </div>
      </section>
    </div>
  );
}
