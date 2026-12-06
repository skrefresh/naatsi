import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { AnswerView } from "@/components/naat/answer-view";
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
  const read = useServerFn(readShare);
  const query = useQuery({ queryKey: ["share", id], queryFn: () => read({ data: { id } }) });
  if (query.isPending)
    return <p className="naat-doc">{es ? "Abriendo la respuesta…" : "Opening the answer…"}</p>;
  if (!query.data) {
    return (
      <main className="naat-doc">
        <h1>{es ? "Este enlace ya no está." : "This link is gone."}</h1>
        <p>
          {es
            ? "La respuesta compartida expiró o nunca existió."
            : "The shared answer expired or never existed."}
        </p>
        <Link to="/">{es ? "Hacer una pregunta" : "Ask a question"}</Link>
      </main>
    );
  }
  return (
    <main className="naat-doc">
      <p className="naat-kicker">{es ? "Solo lectura" : "Read only"}</p>
      <h1>{query.data.question}</h1>
      <AnswerView answer={query.data} />
    </main>
  );
}
