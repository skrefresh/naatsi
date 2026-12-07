import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AnswerColumn, AnswerFollowup } from "@/components/naat/answer-column";
import { useAccount } from "@/components/naat/account-provider";
import { SearchBox } from "@/components/naat/search-box";
import { createConversation } from "@/lib/conversations.functions";
import { useI18n } from "@/lib/i18n";
import { publishShare } from "@/lib/naat/share.functions";
import { useLiveAnswer } from "@/lib/naat/use-live-answer";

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
        content: "Respuesta de Naat con fuentes y la comparación entre modelos.",
      },
      { property: "og:title", content: "Resultados — Naat.si" },
      {
        property: "og:description",
        content: "Respuesta de Naat con fuentes y la comparación entre modelos.",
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
  const create = useServerFn(createConversation);
  const account = useAccount();
  const asking = q.trim().length >= 3;
  const prose = live.answer
    ? [live.answer.headline, ...live.answer.paragraphs].filter(Boolean).join("\n\n")
    : live.text.replace(/\n?AGREEMENT:\s*(high|partial|divergent)\s*$/i, "");
  const related = asking
    ? (es
        ? [`Más sobre ${q.slice(0, 42)}`, "¿Qué fuentes faltan?", "¿En qué no coinciden?"]
        : ["Tell me more", "Which sources are missing?", "Where do they disagree?"]
      ).map((label) => ({
        label,
        onSelect: () => navigate({ to: "/buscar", search: { q: label, context: q } }),
      }))
    : [];

  async function share() {
    const answer = live.answer;
    if (!answer) return;
    try {
      const result = await publish({ data: answer });
      const url = `${window.location.origin}/c/${result.id}`;
      setShareNote(url);
      await navigator.clipboard.writeText(url);
    } catch {
      setShareNote(es ? "No se pudo compartir." : "Could not share.");
    }
  }

  async function save() {
    if (!account.user) {
      await navigate({ to: "/auth" });
      return;
    }
    const thread = await create();
    await navigate({ to: "/conversaciones/$id", params: { id: thread.id }, search: { q } });
  }

  async function copy() {
    const text = prose || q;
    try {
      await navigator.clipboard.writeText(text);
      setShareNote(es ? "Copiado." : "Copied.");
    } catch {
      setShareNote(es ? "No se pudo copiar." : "Could not copy.");
    }
  }

  const errorCopy = /límite|429|demasiad/i.test(live.error)
    ? es
      ? "Hay demasiadas preguntas ahora. Espera un momento y vuelve a intentar."
      : "Too many questions right now. Wait a moment and try again."
    : /proveedor|Inténtalo de nuevo|No se pudo generar/.test(live.error)
      ? live.error
      : t("error.search.body");

  return (
    <div className="answer-page">
      {!asking && <h1 className="answer-question font-display">{es ? "Pregunta." : "Ask."}</h1>}
      {asking && (
        <AnswerColumn
          question={q}
          context={context}
          prose={prose}
          pending={live.status === "running" && !prose}
          streaming={live.status === "running" && !!prose}
          sources={live.answer?.sources ?? live.sources}
          perspectives={live.answer?.perspectives ?? []}
          keyPoints={live.answer?.keyPoints ?? []}
          note={
            shareNote ||
            (offline
              ? es
                ? "Sin conexión. La respuesta esperará a que vuelva la red."
                : "Offline. The answer will wait for the network."
              : "")
          }
          actions={
            <div className="naat-actions">
              <button type="button" onClick={() => void copy()}>
                {es ? "Copiar" : "Copy"}
              </button>
              <button type="button" onClick={() => void share()} disabled={!live.answer}>
                {es ? "Compartir" : "Share"}
              </button>
              <button type="button" onClick={() => setAttempt((value) => value + 1)}>
                {es ? "Regenerar" : "Regenerate"}
              </button>
              <button type="button" onClick={() => void save()}>
                {account.user
                  ? es
                    ? "Guardar"
                    : "Save"
                  : es
                    ? "Entrar para guardar"
                    : "Sign in to save"}
              </button>
            </div>
          }
          related={live.answer ? related : []}
        />
      )}
      {live.status === "error" && (
        <div className="answer-error" role="alert">
          <p>{errorCopy}</p>
          <button type="button" onClick={() => setAttempt((value) => value + 1)}>
            {t("error.retry")}
          </button>
        </div>
      )}
      <AnswerFollowup>
        <SearchBox
          value={followup}
          onChange={setFollowup}
          onSubmit={(question) => {
            setFollowup("");
            void navigate({
              to: "/buscar",
              search: { q: question, context: asking ? context || q : "" },
            });
          }}
          size="sm"
          busy={live.status === "running"}
        />
      </AnswerFollowup>
    </div>
  );
}
