import { createFileRoute } from "@tanstack/react-router";
import { Editorial } from "@/components/naat/editorial";
import { pageHead } from "@/lib/page-head";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/novedades")({
  staticData: { sitemap: true },
  head: () => pageHead("Novedades", "Qué cambió en Naat."),
  component: NewsPage,
});

function NewsPage() {
  const { locale } = useI18n();
  const es = locale === "es";
  return (
    <Editorial
      kicker={es ? "Novedades" : "Changelog"}
      title={es ? "Una identidad, dos luces." : "One identity, two lights."}
      lede={es ? "Lo reciente, en pocas líneas." : "What is recent, in a few lines."}
    >
      <h2>2026</h2>
      <p>
        {es
          ? "Tema claro y tema oscuro. La pregunta al centro. Varios modelos, una respuesta, fuentes que se encienden al citarlas."
          : "Light theme and dark theme. The question in the center. Several models, one answer, sources that light up when cited."}
      </p>
      <p>
        {es
          ? "El motor ya no exige un solo proveedor. Si uno falla o se queda sin cupo, otro responde."
          : "The engine no longer requires a single provider. If one fails or runs out of quota, another answers."}
      </p>
    </Editorial>
  );
}
