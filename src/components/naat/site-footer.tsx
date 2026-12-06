import { Link } from "@tanstack/react-router";
import { NaatLogo } from "./logo";
import { useI18n } from "@/lib/i18n";

const groups = [
  {
    label: { es: "Producto", en: "Product" },
    links: [
      { to: "/", es: "Preguntar", en: "Ask" },
      { to: "/como-funciona", es: "Cómo funciona", en: "How it works" },
      { to: "/modelos", es: "Modelos", en: "Models" },
      { to: "/novedades", es: "Novedades", en: "Changelog" },
    ],
  },
  {
    label: { es: "Confianza", en: "Trust" },
    links: [
      { to: "/confianza", es: "Fuentes", en: "Sources" },
      { to: "/preguntas", es: "Preguntas", en: "FAQ" },
      { to: "/privacidad", es: "Privacidad", en: "Privacy" },
      { to: "/terminos", es: "Términos", en: "Terms" },
    ],
  },
  {
    label: { es: "Casa", en: "House" },
    links: [
      { to: "/sobre", es: "Misión", en: "Mission" },
      { to: "/contacto", es: "Contacto", en: "Contact" },
    ],
  },
] as const;

export function SiteFooter() {
  const { locale } = useI18n();
  const es = locale === "es";
  return (
    <footer className="naat-foot">
      <div>
        <NaatLogo size="sm" />
        <p>
          {es
            ? "Respuestas en español, con fuentes, para México y Latinoamérica."
            : "Spanish answers, with sources, for Mexico and Latin America."}
        </p>
      </div>
      {groups.map((group) => (
        <nav key={group.label.es} aria-label={es ? group.label.es : group.label.en}>
          <span>{es ? group.label.es : group.label.en}</span>
          {group.links.map((link) => (
            <Link key={link.to} to={link.to}>
              {es ? link.es : link.en}
            </Link>
          ))}
        </nav>
      ))}
      <small>© {new Date().getFullYear()} Naat.si</small>
    </footer>
  );
}
