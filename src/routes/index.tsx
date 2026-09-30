import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpenCheck, FileText, MessageSquareText, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { NaatFullLockup } from "@/components/naat/logo";
import { ProviderLogos } from "@/components/naat/provider-logos";
import { SearchBox } from "@/components/naat/search-box";
import { useI18n } from "@/lib/i18n";
import valleyHero from "@/assets/naat-valley-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Naat.si — Una pregunta. Todas las inteligencias. Una respuesta." },
      {
        name: "description",
        content:
          "Haz una pregunta y Naat.si busca en la web, compara varias inteligencias artificiales y te da una respuesta clara con fuentes.",
      },
      { property: "og:title", content: "Naat.si — Una pregunta. Todas las inteligencias. Una respuesta." },
      {
        property: "og:description",
        content:
          "Haz una pregunta y Naat.si busca en la web, compara varias inteligencias artificiales y te da una respuesta clara con fuentes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const EXAMPLES = [
  "¿Cuál es el costo de vida en México?",
  "¿Qué está pasando con la economía mundial?",
  "Compara las mejores ciudades para vivir en Latinoamérica.",
  "Explícame la inteligencia artificial de forma sencilla.",
  "¿Qué debo saber antes de viajar a España?",
];

function Home() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");

  function ask(value: string) {
    navigate({ to: "/buscar", search: { q: value } });
  }

  return (
    <div className="relative -mt-24 min-h-[760px] overflow-hidden pb-10 pt-28 sm:-mt-28 sm:min-h-[820px] sm:pt-36">
      <img
        src={valleyHero}
        alt="Valle mediterráneo entre montañas al atardecer"
        width={1920}
        height={1080}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-hero-wash" aria-hidden="true" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col px-4 sm:px-6 lg:px-8">
        <section className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
          <NaatFullLockup />
          <h1 className="mt-3 max-w-4xl text-balance-tight font-display text-3xl font-extrabold leading-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
            {t("home.headline")}
          </h1>
          <p className="mt-3 max-w-2xl text-balance-tight text-sm font-medium text-foreground/75 sm:text-base lg:text-lg">
            {t("home.sub")}
          </p>

          <div className="mt-7 w-full max-w-4xl">
            <SearchBox value={question} onChange={setQuestion} onSubmit={ask} autoFocus />
          </div>

          <div className="mt-3 flex max-w-4xl flex-wrap justify-center gap-2">
            {EXAMPLES.slice(0, 4).map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setQuestion(example)}
                className="rounded-full border border-card/80 bg-card/90 px-3 py-1.5 text-left text-xs font-semibold text-foreground shadow-soft backdrop-blur transition-colors hover:border-brand hover:text-brand sm:px-4 sm:text-sm"
              >
                {example}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Pillar
            icon={<ShieldCheck className="h-6 w-6 text-verified" />}
            label={t("home.trust.verified")}
            description={t("home.trust.verified.body")}
            tone="verified"
          />
          <Pillar
            icon={<FileText className="h-6 w-6 text-brand" />}
            label={t("home.trust.sources")}
            description={t("home.trust.sources.body")}
            tone="brand"
          />
          <Pillar
            icon={<BookOpenCheck className="h-6 w-6 text-consensus" />}
            label={t("home.trust.multi")}
            description={t("home.trust.multi.body")}
            tone="consensus"
          />
          <Pillar
            icon={<MessageSquareText className="h-6 w-6 text-warning" />}
            label={t("home.trust.clear")}
            description={t("home.trust.clear.body")}
            tone="warning"
          />
        </section>

        <section className="mt-5 border-t border-foreground/15 pt-4 text-center">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.16em] text-foreground/55">{t("home.tech")}</p>
          <ProviderLogos />
        </section>
      </div>
    </div>
  );
}

function Pillar({
  icon,
  label,
  description,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  tone: "verified" | "brand" | "consensus" | "warning";
}) {
  return (
    <article className="flex min-h-36 gap-4 rounded-xl border border-card/80 bg-card/92 p-5 shadow-lift backdrop-blur-sm">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-${tone}-soft`}>{icon}</span>
      <div className="text-left">
        <h2 className="font-display text-base font-bold text-foreground">{label}</h2>
        <p className="mt-1 text-sm leading-snug text-muted-foreground">{description}</p>
      </div>
    </article>
  );
}
