import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileText, Languages, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { NaatFullLockup } from "@/components/naat/logo";
import { SearchBox } from "@/components/naat/search-box";
import { useI18n } from "@/lib/i18n";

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

const TECH = ["OpenAI", "Gemini", "Brave Search", "Claude", "Perplexity"];

function Home() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");

  function ask(value: string) {
    navigate({ to: "/buscar", search: { q: value } });
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-8 pt-14 sm:px-6 sm:pt-20">
      <div className="flex flex-col items-center text-center">
        <NaatFullLockup />
        <h1 className="mt-8 max-w-2xl text-balance-tight font-display text-3xl font-extrabold leading-tight text-foreground sm:text-[2.6rem]">
          {t("home.headline")}
        </h1>
        <p className="mt-4 max-w-xl text-balance-tight text-base text-muted-foreground sm:text-lg">
          {t("home.sub")}
        </p>
      </div>

      <div className="mt-10">
        <SearchBox value={question} onChange={setQuestion} onSubmit={ask} autoFocus />
      </div>

      <div className="mt-6">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          {t("home.examples")}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setQuestion(example)}
              className="rounded-full border border-border bg-card px-4 py-2 text-left text-sm text-foreground/90 transition-colors hover:border-brand hover:text-brand"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-14 grid gap-3 sm:grid-cols-3">
        <Pillar icon={<ShieldCheck className="h-5 w-5 text-verified" />} label={t("home.trust.sources")} />
        <Pillar icon={<FileText className="h-5 w-5 text-brand" />} label={t("home.trust.multi")} />
        <Pillar icon={<Languages className="h-5 w-5 text-warning" />} label={t("home.trust.clear")} />
      </div>

      <div className="mt-14 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          {t("home.tech")}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold text-muted-foreground">
          {TECH.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Pillar({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-4">
      {icon}
      <span className="text-sm font-semibold text-foreground">{label}</span>
    </div>
  );
}
