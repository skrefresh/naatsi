import { createFileRoute } from "@tanstack/react-router";
import { ConceptA } from "@/components/naat/concepts";

export const Route = createFileRoute("/concepto_/a")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({
    vista: search["vista"] === "respuesta" ? ("respuesta" as const) : ("inicio" as const),
  }),
  head: () => ({
    meta: [{ title: "Concepto A — Luz — Naat.si" }, { name: "robots", content: "noindex" }],
  }),
  component: LuzPage,
});

function LuzPage() {
  const { vista } = Route.useSearch();
  return <ConceptA vista={vista} />;
}
