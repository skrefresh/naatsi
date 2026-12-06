import { createFileRoute } from "@tanstack/react-router";
import { Editorial } from "@/components/naat/editorial";
import { pageHead } from "@/lib/page-head";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/confianza")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Fuentes y confianza",
      "Cómo Naat cita fuentes y qué significa el acuerdo entre modelos.",
    ),
  component: TrustPage,
});

function TrustPage() {
  const { locale } = useI18n();
  const es = locale === "es";
  return (
    <Editorial
      kicker={es ? "Confianza" : "Trust"}
      title={es ? "Las fuentes no son un adorno." : "Sources are not decoration."}
      lede={
        es
          ? "Una respuesta de Naat se puede abrir. Cada cifra debería poder rastrearse."
          : "A Naat answer can be opened. A figure should be traceable."
      }
    >
      <h2>{es ? "De dónde salen" : "Where they come from"}</h2>
      <p>
        {es
          ? "Naat busca primero en México, después en el resto de Latinoamérica y al final en otras regiones. Brave es opcional. Si no está, usa DuckDuckGo en español de México y Wikipedia en español."
          : "Naat looks in Mexico first, then the rest of Latin America, then elsewhere. Brave is optional. Without it, Naat uses DuckDuckGo in Mexican Spanish and Spanish Wikipedia."}
      </p>
      <h2>{es ? "Qué significa coincidir" : "What agreement means"}</h2>
      <p>
        {es
          ? "Coinciden: varios modelos sostienen lo mismo y las fuentes lo apoyan. En parte: hay un núcleo común y matices. Discrepan: las lecturas se separan. El consenso no es una prueba."
          : "Agree: several models say the same thing and the sources support it. Partly: a shared core with nuance. Disagree: the readings split. Consensus is not proof."}
      </p>
      <h2>{es ? "Límites" : "Limits"}</h2>
      <p>
        {es
          ? "Naat puede equivocarse, quedar sin fuentes o citar de más. No sustituye asesoría médica, legal ni financiera. Si una fuente importa, ábrela."
          : "Naat can be wrong, miss sources, or over-cite. It does not replace medical, legal, or financial advice. If a source matters, open it."}
      </p>
    </Editorial>
  );
}
