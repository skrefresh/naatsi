import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  BookOpenCheck,
  CheckCircle2,
  FileText,
  Globe2,
  Languages,
  Layers,
  MessageSquareText,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import valley from "@/assets/naat-valley-hero.jpg";
import { NaatFullLockup } from "@/components/naat/logo";
import { ProviderTiles } from "@/components/naat/provider-logos";
import { SearchBox } from "@/components/naat/search-box";
import { SubscribeBox } from "@/components/naat/subscribe-box";
import { Button } from "@/components/ui/button";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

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

const EXAMPLES = [
  "¿Qué pasa en el mundo hoy?",
  "¿Cuál es el costo de vida en México?",
  "Compara las mejores ciudades para vivir en Latinoamérica.",
  "Explícame la inteligencia artificial de forma sencilla.",
];

const FLOW: Array<{ icon: typeof Search; title: TranslationKey; body: TranslationKey; tone: Tone }> = [
  { icon: Search, title: "home.flow.search", body: "home.flow.search.body", tone: "brand" },
  { icon: Languages, title: "home.flow.ask", body: "home.flow.ask.body", tone: "verified" },
  { icon: Layers, title: "home.flow.compare", body: "home.flow.compare.body", tone: "consensus" },
  { icon: CheckCircle2, title: "home.flow.best", body: "home.flow.best.body", tone: "warning" },
  { icon: Users, title: "home.flow.all", body: "home.flow.all.body", tone: "verified" },
  { icon: Globe2, title: "home.flow.region", body: "home.flow.region.body", tone: "brand" },
];

type Tone = "verified" | "brand" | "consensus" | "warning";
const TONE: Record<Tone, string> = {
  verified: "bg-verified-soft text-verified",
  brand: "bg-brand-soft text-brand",
  consensus: "bg-consensus-soft text-consensus",
  warning: "bg-warning-soft text-warning",
};

function Home() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");

  function ask(value: string) {
    navigate({ to: "/buscar", search: { q: value } });
  }

  return (
    <div className="w-full">
      {/* Hero Section - The Main Action */}
      <section className="relative isolate overflow-hidden">
        <img src={valley} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/80 to-background" />
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground backdrop-blur sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
            Claude • GPT • Gemini • Mistral • Perplexity • Llama
          </div>
          
          <NaatFullLockup className="scale-90 sm:scale-100" />
          
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-brand">
            {t("home.platform")} 
            <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brand border border-brand/20">Beta</span>
          </p>

          <h1 className="mt-4 text-balance-tight font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl lg:text-6xl">
            {t("home.headline")}
          </h1>
          
          <p className="mt-6 max-w-xl text-balance-tight text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("home.sub")}
          </p>

          <div className="mt-10 w-full transform transition-all focus-within:scale-[1.02]">
            <SearchBox value={question} onChange={setQuestion} onSubmit={ask} autoFocus />
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {EXAMPLES.map((example) => (
              <Button
                key={example}
                type="button"
                variant="outline"
                onClick={() => setQuestion(example)}
                className="h-auto rounded-full bg-card/40 px-3.5 py-1.5 text-xs font-medium text-muted-foreground border-border/50 backdrop-blur hover:bg-card/60 hover:text-foreground transition-all sm:text-sm"
              >
                {example}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
        {/* Why Trust NAAT - Simplified Section */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TrustCard icon={ShieldCheck} tone="verified" title={t("home.trust.verified")} body={t("home.trust.verified.body")} />
          <TrustCard icon={FileText} tone="brand" title={t("home.trust.sources")} body={t("home.trust.sources.body")} />
          <TrustCard icon={BookOpenCheck} tone="consensus" title={t("home.trust.multi")} body={t("home.trust.multi.body")} />
          <TrustCard icon={MessageSquareText} tone="warning" title={t("home.trust.clear")} body={t("home.trust.clear.body")} />
        </section>

        {/* How it Works - Provider Tech */}
        <section className="mt-24 text-center">
          <h2 className="mb-10 font-display text-2xl font-bold text-foreground sm:text-3xl">{t("home.tech")}</h2>
          <ProviderTiles moreLabel={t("home.more")} />
        </section>

        {/* Capabilities Flow */}
        <section className="mt-24">
          <h2 className="text-center font-display text-2xl font-bold text-foreground sm:text-3xl">{t("home.flow.title")}</h2>
          <div className="mt-12 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {FLOW.map(({ icon: Icon, title, body, tone }) => (
              <div key={title} className="group flex items-start gap-4 p-2 transition-all hover:translate-x-1">
                <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm transition-transform group-hover:scale-110", TONE[tone])}>
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-foreground">{t(title)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-32 rounded-3xl bg-brand/5 p-8 border border-brand/10 sm:p-12">
          <SubscribeBox />
        </div>
      </div>
    </div>
  );
}

function TrustCard({ icon: Icon, tone, title, body }: { icon: typeof Search; tone: Tone; title: string; body: string }) {
  return (
    <article className="group rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:border-brand/50 hover:shadow-lg">
      <span className={cn("flex h-12 w-12 items-center justify-center rounded-xl transition-colors", TONE[tone])}>
        <Icon className="h-6 w-6" />
      </span>
      <h2 className="mt-5 font-display text-lg font-bold text-foreground">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </article>
  );
}
