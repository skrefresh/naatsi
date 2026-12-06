import { createFileRoute } from "@tanstack/react-router";
import { ConceptC } from "@/components/naat/concepts";

export const Route = createFileRoute("/concepto_/c")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({
    vista: search["vista"] === "respuesta" ? ("respuesta" as const) : ("inicio" as const),
  }),
  head: () => ({
    meta: [{ title: "Concepto C — Capas — Naat.si" }, { name: "robots", content: "noindex" }],
  }),
  component: CapasPage,
});

function CapasPage() {
  const { vista } = Route.useSearch();
  return <ConceptC vista={vista} />;
}
