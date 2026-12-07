import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, History, Menu, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { NaatMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { useAccount } from "./account-provider";
import { useI18n } from "@/lib/i18n";
import { THEME_STORAGE_KEY, type ThemeName } from "@/lib/theme";

const pages = [
  { href: "/como-funciona", es: "Cómo funciona", en: "How it works" },
  { href: "/modelos", es: "Modelos", en: "Models" },
  { href: "/confianza", es: "Fuentes y confianza", en: "Sources and trust" },
  { href: "/sobre", es: "Misión", en: "Mission" },
  { href: "/preguntas", es: "Preguntas", en: "Questions" },
  { href: "/novedades", es: "Novedades", en: "Changelog" },
  { href: "/contacto", es: "Contacto", en: "Contact" },
  { href: "/privacidad", es: "Privacidad", en: "Privacy" },
  { href: "/terminos", es: "Términos", en: "Terms" },
] as const;

const prompts = [
  "¿Cuál es el salario mínimo en México?",
  "¿Qué es el SAT?",
  "¿Cómo funciona la energía solar?",
  "¿Qué derechos tengo como trabajador?",
];

export function SiteHeader() {
  const { locale, setLocale } = useI18n();
  const es = locale === "es";
  const account = useAccount();
  const navigate = useNavigate();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      } else if (event.key === "Escape") {
        setOpen(false);
        setMenu(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return {
      links: pages.filter(
        (page) =>
          !needle ||
          page.es.toLowerCase().includes(needle) ||
          page.en.toLowerCase().includes(needle),
      ),
      ideas: prompts.filter((prompt) => !needle || prompt.toLowerCase().includes(needle)),
    };
  }, [query]);

  function ask(value: string) {
    const question = value.trim();
    if (question.length < 3) return;
    setOpen(false);
    setQuery("");
    const go = () => navigate({ to: "/buscar", search: { q: question, context: "" } });
    if (
      typeof document.startViewTransition === "function" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      document.startViewTransition(() => {
        void go();
      });
    } else {
      void go();
    }
  }

  function flipTheme() {
    const next: ThemeName =
      document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.style.colorScheme = next;
    localStorage.setItem(THEME_STORAGE_KEY, next);
    setOpen(false);
  }

  return (
    <>
      <header className="naat-dock" data-path={path}>
        <Link to="/" aria-label="Naat.si" className="naat-mark">
          <NaatMark className="h-7 w-7" />
        </Link>
        <button type="button" className="naat-ask" onClick={() => setOpen(true)}>
          <Search className="h-4 w-4" />
          <span>{es ? "Preguntar" : "Ask"}</span>
          <kbd>⌘K</kbd>
        </button>
        <ThemeToggle />
        {account.user ? (
          <Link to="/account" className="naat-avatar" aria-label={es ? "Cuenta" : "Account"}>
            {(account.displayName || account.user.email || "N").slice(0, 1).toUpperCase()}
          </Link>
        ) : (
          <Link to="/auth" className="naat-enter">
            {es ? "Entrar" : "Sign in"}
          </Link>
        )}
        <button
          type="button"
          className="naat-menu"
          aria-label={es ? "Menú" : "Menu"}
          aria-expanded={menu}
          onClick={() => setMenu(true)}
        >
          <Menu className="h-4 w-4" />
        </button>
      </header>

      {menu && (
        <div
          className="naat-sheet"
          role="dialog"
          aria-modal="true"
          aria-label={es ? "Menú" : "Menu"}
        >
          <button
            type="button"
            className="naat-sheet-close"
            onClick={() => setMenu(false)}
            aria-label={es ? "Cerrar" : "Close"}
          >
            <X />
          </button>
          <p className="naat-kicker">Naat</p>
          <nav>
            {pages.map((page) => (
              <Link key={page.href} to={page.href} onClick={() => setMenu(false)}>
                {es ? page.es : page.en}
                <ArrowUpRight />
              </Link>
            ))}
            {account.user && (
              <Link to="/conversaciones" onClick={() => setMenu(false)}>
                <History className="h-4 w-4" />
                {es ? "Historial" : "History"}
              </Link>
            )}
          </nav>
          <div className="naat-sheet-lang">
            <button type="button" aria-pressed={locale === "es"} onClick={() => setLocale("es")}>
              ES
            </button>
            <button type="button" aria-pressed={locale === "en"} onClick={() => setLocale("en")}>
              EN
            </button>
          </div>
        </div>
      )}

      {open && (
        <div
          className="naat-palette"
          role="dialog"
          aria-modal="true"
          aria-label={es ? "Preguntar" : "Ask"}
        >
          <button
            type="button"
            className="naat-palette-backdrop"
            aria-label={es ? "Cerrar" : "Close"}
            onClick={() => setOpen(false)}
          />
          <form
            className="naat-palette-panel"
            onSubmit={(event) => {
              event.preventDefault();
              ask(query);
            }}
          >
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={es ? "Pregunta, página o tema…" : "Question, page, or theme…"}
              aria-label={es ? "Buscar" : "Search"}
            />
            <ul>
              {filtered.ideas.map((idea) => (
                <li key={idea}>
                  <button type="button" onClick={() => ask(idea)}>
                    {idea}
                  </button>
                </li>
              ))}
              {filtered.links.map((page) => (
                <li key={page.href}>
                  <Link to={page.href} onClick={() => setOpen(false)}>
                    {es ? page.es : page.en}
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={flipTheme}>
                  {es ? "Cambiar tema" : "Switch theme"}
                </button>
              </li>
            </ul>
          </form>
        </div>
      )}
    </>
  );
}
