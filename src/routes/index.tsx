import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpenCheck, FileText, MessageSquareText, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { NaatFullLockup } from "@/components/naat/logo";
import { ProviderLogos } from "@/components/naat/provider-logos";
import { SearchBox } from "@/components/naat/search-box";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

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
    <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-16 sm:px-6 sm:pt-24">
        <section className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
          <NaatFullLockup className="scale-90 sm:scale-100" />
          <h1 className="mt-8 max-w-3xl text-balance-tight font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl lg:text-6xl">
            {t("home.headline")}
          </h1>
          <p className="mt-5 max-w-xl text-balance-tight text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("home.sub")}
          </p>

          <div className="mt-10 w-full">
            <SearchBox value={question} onChange={setQuestion} onSubmit={ask} autoFocus />
          </div>

          <div className="mt-4 flex max-w-2xl flex-wrap justify-center gap-x-4 gap-y-2">
            {EXAMPLES.slice(0, 4).map((example) => (
              <Button
                key={example}
                type="button"
                onClick={() => setQuestion(example)}
                variant="link"
                className="h-auto p-0 text-left text-xs text-muted-foreground sm:text-sm"
              >
                {example}
              </Button>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-24 grid max-w-5xl border-y border-border sm:grid-cols-2 lg:grid-cols-4">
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

        <section className="mx-auto mt-14 max-w-4xl text-center">
          <p className="mb-6 text-xs font-bold uppercase text-muted-foreground">{t("home.tech")}</p>
          <ProviderLogos />
        </section>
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
    <article className="flex min-h-40 gap-4 border-b border-border p-6 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-md", tone === "verified" && "bg-verified-soft", tone === "brand" && "bg-brand-soft", tone === "consensus" && "bg-consensus-soft", tone === "warning" && "bg-warning-soft")}>{icon}</span>
      <div className="text-left">
        <h2 className="font-display text-base font-bold text-foreground">{label}</h2>
        <p className="mt-1 text-sm leading-snug text-muted-foreground">{description}</p>
      </div>
    </article>
  );
}
