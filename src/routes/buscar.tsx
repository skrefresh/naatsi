import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { AnswerView } from "@/components/naat/answer-view";
import { AnswerSkeleton, ResearchStatus } from "@/components/naat/research-status";
import { SearchBox } from "@/components/naat/search-box";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { naatSearch } from "@/lib/naat/search.functions";
import type { NaatAnswer } from "@/lib/naat/types";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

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
  const navigate = useNavigate();
  const search = useServerFn(naatSearch);
  const [draft, setDraft] = useState(q);
  const [followup, setFollowup] = useState("");

  useEffect(() => setDraft(q), [q]);

  const query = useQuery({
    queryKey: ["naat-search", q, context],
    enabled: q.trim().length >= 3,
    queryFn: async () => {
      const remote = import.meta.env["VITE_NAAT_API_URL"] as string | undefined;
      if (!remote)
        return search({ data: { question: q.trim(), previousQuestion: context || undefined } });
      const res = await fetch(remote, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q.trim(), previousQuestion: context || undefined }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(body?.message || "answer_failed");
      }
      return (await res.json()) as NaatAnswer;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  return (
    <div className="results-layout journey-page mx-auto px-4 pb-20 pt-6 sm:px-6 sm:pt-10">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button variant="link" asChild className="px-0 text-muted-foreground">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            {locale === "es" ? "Nueva búsqueda" : "New search"}
          </Link>
        </Button>
        <span className="text-xs text-brand">
          NAAT / {locale === "es" ? "INVESTIGACIÓN" : "RESEARCH"}
        </span>
      </div>
      <div className="sticky top-[64px] z-30 -mx-4 bg-background/95 px-4 py-4 backdrop-blur-md sm:top-[80px] sm:-mx-6 sm:px-6">
        <SearchBox
          value={draft}
          onChange={setDraft}
          onSubmit={(question) => navigate({ to: "/buscar", search: { q: question, context: "" } })}
          size="sm"
          busy={query.isFetching}
        />
      </div>

      {q.trim().length < 3 && (
        <section className="py-16">
          <p className="page-eyebrow">{locale === "es" ? "EMPIEZA AQUÍ" : "START HERE"}</p>
          <h1 className="text-3xl font-semibold">
            {locale === "es" ? "¿Qué quieres entender?" : "What would you like to understand?"}
          </h1>
          <div className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {(locale === "es"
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

      {query.isPending && q.trim().length >= 3 && (
        <div className="mt-8">
          <p className="mb-4 text-sm text-muted-foreground">{t("status.title")}...</p>
          <ResearchStatus />
          <AnswerSkeleton />
        </div>
      )}

      {query.isError && (
        <div className="mt-8 border-l-2 border-destructive py-2 pl-5">
          <h2 className="font-display text-lg font-bold text-foreground">
            {t("error.search.title")}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {query.error instanceof Error &&
            /proveedor|Inténtalo de nuevo|No se pudo generar/.test(query.error.message)
              ? query.error.message
              : t("error.search.body")}
          </p>
          <Button onClick={() => query.refetch()} className="mt-4 px-5">
            {t("error.retry")}
          </Button>
        </div>
      )}

      {query.data && (
        <div className="mt-8">
          {context && (
            <p className="mb-5 border-l-2 border-brand pl-3 text-xs text-muted-foreground">
              {locale === "es" ? "En relación con" : "Following up on"}: {context}
            </p>
          )}
          <h1 className="font-display text-2xl font-bold leading-snug text-foreground sm:text-3xl">
            {query.data.question}
          </h1>
          <div className="mt-6">
            <AnswerView answer={query.data} />
          </div>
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
              busy={query.isFetching}
            />
          </div>
        </div>
      )}
    </div>
  );
}
