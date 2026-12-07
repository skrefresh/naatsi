import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useHomeMotion } from "@/hooks/use-home-motion";
import { SearchBox } from "@/components/naat/search-box";
import { useAccount } from "@/components/naat/account-provider";
import { createConversation } from "@/lib/conversations.functions";
import { conversationErrorMessage } from "@/lib/conversation-errors";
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
  const { locale } = useI18n();
  const es = locale === "es";
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const motion = useHomeMotion();
  const account = useAccount();
  const create = useServerFn(createConversation);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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
      <section className="naat-stage">
        <div className="hero-copy">
          <div className="hero-copy-inner">
            <h1 className="hero-headline font-display">{es ? "Pregunta." : "Ask."}</h1>
            <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
              {es
                ? "Escribe. Naat junta fuentes y varias inteligencias, y deja a la vista en qué coinciden."
                : "Write. Naat gathers sources and several intelligences, and shows where they agree."}
            </p>
            <div className="hero-search pointer-events-auto mt-7">
              <SearchBox value={question} onChange={setQuestion} onSubmit={ask} busy={busy} />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              {es
                ? "Sin cuenta. Las respuestas pueden contener errores."
                : "No account needed. Answers may contain errors."}
            </p>
            {question.trim().length > 1 && (
              <ul className="naat-suggest pointer-events-auto">
                {(es
                  ? [
                      "¿Cuál es el salario mínimo en México?",
                      "¿Qué es el SAT?",
                      "¿Cómo funciona la energía solar?",
                      "¿Qué derechos tengo como trabajador?",
                    ]
                  : [
                      "What is the minimum wage in Mexico?",
                      "What is SAT?",
                      "How does solar energy work?",
                      "What rights do workers have?",
                    ]
                )
                  .filter((idea) => idea.toLowerCase().includes(question.trim().toLowerCase()))
                  .map((idea) => (
                    <li key={idea}>
                      <button type="button" onClick={() => ask(idea)}>
                        {idea}
                      </button>
                    </li>
                  ))}
              </ul>
            )}
            <div className="pointer-events-auto mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {(es ? ["Salario mínimo", "Energía solar"] : ["Minimum wage", "Solar energy"]).map(
                (example, index) => (
                  <button
                    key={example}
                    type="button"
                    className="underline-offset-4 hover:underline"
                    onClick={() =>
                      ask(
                        es
                          ? [
                              "¿Cuál es el salario mínimo en México?",
                              "¿Cómo funciona la energía solar?",
                            ][index]!
                          : ["What is the minimum wage in Mexico?", "How does solar energy work?"][
                              index
                            ]!,
                      )
                    }
                  >
                    {example}
                  </button>
                ),
              )}
            </div>
            {error && (
              <p role="alert" className="mt-3 text-destructive">
                {error}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
