import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AnswerFollowup, AnswerShimmer } from "@/components/naat/answer-column";
import { AnswerView } from "@/components/naat/answer-view";
import { SearchBox } from "@/components/naat/search-box";
import { readShare } from "@/lib/naat/share.functions";
import { pageHead } from "@/lib/page-head";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/c_/$id")({
  staticData: { sitemap: false },
  head: () =>
    pageHead("Respuesta compartida", "Una respuesta pública de Naat, de solo lectura.", true),
  component: SharedAnswer,
});

function SharedAnswer() {
  const { id } = Route.useParams();
  const { locale } = useI18n();
  const es = locale === "es";
  const navigate = useNavigate();
  const read = useServerFn(readShare);
  const [followup, setFollowup] = useState("");
  const [note, setNote] = useState("");
  const query = useQuery({ queryKey: ["share", id], queryFn: () => read({ data: { id } }) });

  if (query.isPending) {
    return (
      <div className="answer-page">
        <AnswerShimmer label={es ? "Abriendo la respuesta" : "Opening the answer"} />
      </div>
    );
  }
  if (!query.data) {
    return (
      <main className="answer-page">
        <h1 className="answer-question font-display">
          {es ? "Este enlace ya no está." : "This link is gone."}
        </h1>
        <p className="answer-prose">
          {es
            ? "La respuesta compartida expiró o nunca existió."
            : "The shared answer expired or never existed."}
        </p>
      </main>
    );
  }
  const answer = query.data;
  const prose = [answer.headline, ...answer.paragraphs].filter(Boolean).join("\n\n");
  return (
    <div className="answer-page">
      <AnswerView
        answer={answer}
        note={note}
        actions={
          <div className="naat-actions">
            <button
              type="button"
              onClick={() =>
                void navigator.clipboard.writeText(prose).then(
                  () => setNote(es ? "Copiado." : "Copied."),
                  () => setNote(es ? "No se pudo copiar." : "Could not copy."),
                )
              }
            >
              {es ? "Copiar" : "Copy"}
            </button>
            <button
              type="button"
              onClick={() =>
                void navigator.clipboard.writeText(window.location.href).then(
                  () => setNote(window.location.href),
                  () => setNote(es ? "No se pudo compartir." : "Could not share."),
                )
              }
            >
              {es ? "Compartir" : "Share"}
            </button>
          </div>
        }
      />
      <AnswerFollowup>
        <SearchBox
          value={followup}
          onChange={setFollowup}
          onSubmit={(question) => {
            void navigate({ to: "/buscar", search: { q: question, context: answer.question } });
          }}
          size="sm"
        />
      </AnswerFollowup>
    </div>
  );
}
