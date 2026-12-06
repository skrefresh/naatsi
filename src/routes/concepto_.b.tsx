import { createFileRoute } from "@tanstack/react-router";
import { ConceptB } from "@/components/naat/concepts";

export const Route = createFileRoute("/concepto_/b")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({
    vista: search["vista"] === "respuesta" ? ("respuesta" as const) : ("inicio" as const),
  }),
  head: () => ({
    meta: [{ title: "Concepto B — Medianoche — Naat.si" }, { name: "robots", content: "noindex" }],
  }),
  component: NochePage,
});

function NochePage() {
  const { vista } = Route.useSearch();
  return <ConceptB vista={vista} />;
}
