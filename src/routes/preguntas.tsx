import { createFileRoute } from "@tanstack/react-router";
import { Editorial } from "@/components/naat/editorial";
import { pageHead } from "@/lib/page-head";
import { useI18n } from "@/lib/i18n";

const items = [
  {
    es: [
      "¿Necesito una cuenta?",
      "No. Preguntas sin guardar nada. La cuenta sirve para conservar el historial.",
    ],
    en: [
      "Do I need an account?",
      "No. Ask without saving anything. An account keeps your history.",
    ],
  },
  {
    es: [
      "¿Por qué hay varios modelos?",
      "Para que una sola inteligencia no decida la respuesta. Ves dónde coinciden y dónde no.",
    ],
    en: [
      "Why several models?",
      "So one system does not decide the answer. You see where they agree and where they do not.",
    ],
  },
  {
    es: [
      "¿Naat inventa fuentes?",
      "No debe. Si no hay fuentes, la respuesta lo dice. Aun así, revisa lo importante.",
    ],
    en: [
      "Does Naat invent sources?",
      "It should not. If there are no sources, the answer says so. Still check what matters.",
    ],
  },
  {
    es: [
      "¿Puedo compartir una respuesta?",
      "Sí. Compartir crea una página pública de solo lectura.",
    ],
    en: ["Can I share an answer?", "Yes. Sharing creates a public read-only page."],
  },
  {
    es: [
      "¿En qué idioma responde?",
      "En español, aunque preguntes en otro idioma. La interfaz puede pasar a inglés.",
    ],
    en: [
      "Which language does it answer in?",
      "Spanish, even if you ask in another language. The interface can switch to English.",
    ],
  },
];

export const Route = createFileRoute("/preguntas")({
  staticData: { sitemap: true },
  head: () => pageHead("Preguntas frecuentes", "Cuenta, modelos, fuentes e idioma en Naat."),
  component: FaqPage,
});

function FaqPage() {
  const { locale } = useI18n();
  const es = locale === "es";
  return (
    <Editorial
      kicker={es ? "Preguntas" : "Questions"}
      title={es ? "Lo que suele preguntarse." : "What people usually ask."}
      lede={
        es
          ? "Respuestas cortas. El detalle está en Cómo funciona y en Fuentes."
          : "Short answers. The detail lives in How it works and Sources."
      }
    >
      {items.map((item) => {
        const [q, a] = es ? item.es : item.en;
        return (
          <section key={q}>
            <h2>{q}</h2>
            <p>{a}</p>
          </section>
        );
      })}
    </Editorial>
  );
}
