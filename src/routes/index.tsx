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
      {/* Hero over a soft Latin-American valley, fading into the page */}
      <section className="relative isolate overflow-hidden">
        <img src={valley} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/80 to-background" />
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20">
          <NaatFullLockup className="scale-90 sm:scale-100" />
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-brand">{t("home.platform")}</p>
          <h1 className="mt-3 text-balance-tight font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl">
            {t("home.headline")}
          </h1>
          <p className="mt-4 max-w-xl text-balance-tight text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("home.sub")}
          </p>
          <div className="mt-8 w-full">
            <SearchBox value={question} onChange={setQuestion} onSubmit={ask} autoFocus />
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {EXAMPLES.map((example) => (
              <Button
                key={example}
                type="button"
                variant="outline"
                onClick={() => setQuestion(example)}
                className="h-auto rounded-full bg-card/80 px-3.5 py-1.5 text-xs font-semibold text-foreground backdrop-blur sm:text-sm"
              >
                {example}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        {/* Four trust cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TrustCard icon={ShieldCheck} tone="verified" title={t("home.trust.verified")} body={t("home.trust.verified.body")} />
          <TrustCard icon={FileText} tone="brand" title={t("home.trust.sources")} body={t("home.trust.sources.body")} />
          <TrustCard icon={BookOpenCheck} tone="consensus" title={t("home.trust.multi")} body={t("home.trust.multi.body")} />
          <TrustCard icon={MessageSquareText} tone="warning" title={t("home.trust.clear")} body={t("home.trust.clear.body")} />
        </section>

        {/* Provider tiles */}
        <section className="mt-20 text-center">
          <p className="mb-6 text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("home.tech")}</p>
          <ProviderTiles moreLabel={t("home.more")} />
        </section>

        {/* What you can do */}
        <section className="mt-20">
          <h2 className="text-center font-display text-2xl font-bold text-foreground sm:text-3xl">{t("home.flow.title")}</h2>
          <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {FLOW.map(({ icon: Icon, title, body, tone }) => (
              <div key={title} className="flex items-center gap-4">
                <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-full", TONE[tone])}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-foreground">{t(title)}</h3>
                  <p className="text-sm text-muted-foreground">{t(body)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-20">
          <SubscribeBox />
        </div>
      </div>
    </div>
  );
}

function TrustCard({ icon: Icon, tone, title, body }: { icon: typeof Search; tone: Tone; title: string; body: string }) {
  return (
    <article className="-mt-2 rounded-xl border border-border bg-card p-5 shadow-soft first:mt-0 sm:mt-0">
      <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg", TONE[tone])}>
        <Icon className="h-5 w-5" />
      </span>
      <h2 className="mt-4 font-display text-base font-bold text-foreground">{title}</h2>
      <p className="mt-1 text-sm leading-snug text-muted-foreground">{body}</p>
    </article>
  );
}
