import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AnswerView } from "@/components/naat/answer-view";
import { useAccount } from "@/components/naat/account-provider";
import { publishShare } from "@/lib/naat/share.functions";
import { naatFeedback } from "@/lib/naat/search.functions";
import { Convergence } from "@/components/naat/convergence";
import { SearchBox } from "@/components/naat/search-box";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useLiveAnswer } from "@/lib/naat/use-live-answer";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/buscar")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search["q"] === "string" ? (search["q"] as string).slice(0, 500) : "",
    context: typeof search["context"] === "string" ? search["context"].slice(0, 500) : "",
  }),
  head: () => ({
    meta: [
      { title: "Resultados — Naat.si" },
      {
        name: "description",
        content:
          "Respuesta Naat con fuentes consultadas y las perspectivas de cada inteligencia artificial.",
      },
      { property: "og:title", content: "Resultados — Naat.si" },
      {
        property: "og:description",
        content:
          "Respuesta Naat con fuentes consultadas y las perspectivas de cada inteligencia artificial.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SearchResults,
});

function SearchResults() {
  const { q, context } = Route.useSearch();
  const { t, locale } = useI18n();
  const es = locale === "es";
  const navigate = useNavigate();
  const [draft, setDraft] = useState(q);
  const [followup, setFollowup] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [shareNote, setShareNote] = useState("");
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  const live = useLiveAnswer(q, context, attempt);
  const publish = useServerFn(publishShare);
  const feedback = useServerFn(naatFeedback);
  const account = useAccount();
  const asking = q.trim().length >= 3;

  return (
    <div className="results-layout mesa-results mx-auto px-4 pb-20 pt-6 sm:px-6 sm:pt-10">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button variant="link" asChild className="px-0 text-muted-foreground">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            {es ? "Nueva búsqueda" : "New search"}
          </Link>
        </Button>
        <span className="text-xs text-muted-foreground">
          {live.status === "running" ? (es ? "Formando" : "Forming") : es ? "Respuesta" : "Answer"}
        </span>
      </div>
      <div className="py-2">
        <SearchBox
          value={draft}
          onChange={setDraft}
          onSubmit={(question) => navigate({ to: "/buscar", search: { q: question, context: "" } })}
          size="sm"
          busy={live.status === "running"}
        />
      </div>

      {!asking && (
        <section className="py-16">
          <p className="naat-kicker">Naat</p>
          <h1 className="mt-3 font-display text-5xl">{es ? "Pregunta." : "Ask."}</h1>
          <div className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {(es
              ? ["¿Cómo funciona la energía solar?", "¿Qué es la inflación en México?"]
              : ["How does solar energy work?", "What is inflation in Mexico?"]
            ).map((question) => (
              <Button
                variant="ghost"
                key={question}
                className="explore-question"
                onClick={() => navigate({ to: "/buscar", search: { q: question, context: "" } })}
              >
                {question}
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </Button>
            ))}
          </div>
        </section>
      )}

      {asking && (
        <div className="mt-6">
          {context && (
            <p className="mb-4 border-l-2 border-brand pl-3 text-xs text-muted-foreground">
              {es ? "En relación con" : "Following up on"}: {context}
            </p>
          )}
          <h1 className="font-display text-2xl font-semibold leading-snug text-foreground sm:text-3xl">
            {q}
          </h1>
          <div className="mt-6">
            <Convergence live={live} />
          </div>
        </div>
      )}

      {live.status === "error" && (
        <div className="mt-8 border-l-2 border-destructive py-2 pl-5">
          <h2 className="font-display text-lg font-bold text-foreground">
            {t("error.search.title")}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {/límite|429|demasiad/i.test(live.error)
              ? es
                ? "Hay demasiadas preguntas ahora. Espera un momento y vuelve a intentar."
                : "Too many questions right now. Wait a moment and try again."
              : /proveedor|Inténtalo de nuevo|No se pudo generar/.test(live.error)
                ? live.error
                : t("error.search.body")}
          </p>
          <Button onClick={() => setAttempt((value) => value + 1)} className="mt-4 px-5">
            {t("error.retry")}
          </Button>
        </div>
      )}

      {offline && (
        <p role="status" className="mt-6 text-sm text-warning">
          {es
            ? "Sin conexión. La respuesta esperará a que vuelva la red."
            : "Offline. The answer will wait for the network."}
        </p>
      )}
      {live.answer && (
        <div className="mt-10">
          <div className="naat-actions">
            <button
              type="button"
              onClick={() =>
                void navigator.clipboard.writeText(
                  [live.answer?.headline, ...(live.answer?.paragraphs ?? [])].join("\n\n"),
                )
              }
            >
              {es ? "Copiar" : "Copy"}
            </button>
            <button
              type="button"
              onClick={() => {
                const answer = live.answer;
                if (!answer) return;
                void publish({ data: answer })
                  .then((result) => {
                    const url = `${window.location.origin}/c/${result.id}`;
                    setShareNote(url);
                    return navigator.clipboard.writeText(url);
                  })
                  .catch(() => setShareNote(es ? "No se pudo compartir." : "Could not share."));
              }}
            >
              {es ? "Compartir" : "Share"}
            </button>
            {account.user ? (
              <Link to="/conversaciones">{es ? "Guardar en historial" : "Save to history"}</Link>
            ) : (
              <Link to="/auth">{es ? "Entra para guardar" : "Sign in to save"}</Link>
            )}
            <button
              type="button"
              onClick={() => void feedback({ data: { answerId: live.answer!.id, rating: "up" } })}
            >
              {es ? "Útil" : "Useful"}
            </button>
            <button
              type="button"
              onClick={() => void feedback({ data: { answerId: live.answer!.id, rating: "down" } })}
            >
              {es ? "Mejorable" : "Needs work"}
            </button>
          </div>
          {shareNote && (
            <p role="status" className="mt-3 text-sm text-muted-foreground">
              {shareNote}
            </p>
          )}
          <AnswerView answer={live.answer} />
          <ul className="naat-related">
            {(es
              ? [`Más sobre ${q.slice(0, 42)}`, "¿Qué fuentes faltan?", "¿En qué no coinciden?"]
              : ["Tell me more", "Which sources are missing?", "Where do they disagree?"]
            ).map((idea) => (
              <li key={idea}>
                <button
                  type="button"
                  onClick={() => navigate({ to: "/buscar", search: { q: idea, context: q } })}
                >
                  {idea}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-12 border-t border-border pt-8">
            <h3 className="mb-4 font-display text-lg font-bold text-foreground">
              {t("results.followup")}
            </h3>
            <SearchBox
              value={followup}
              onChange={setFollowup}
              onSubmit={(question) => {
                setFollowup("");
                navigate({ to: "/buscar", search: { q: question, context: context || q } });
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? "auto"
                    : "smooth",
                });
              }}
              size="lg"
              busy={live.status === "running"}
            />
          </div>
        </div>
      )}
    </div>
  );
}
