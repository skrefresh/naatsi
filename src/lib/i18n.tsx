import type React from "react";
import { initialInterfaceLocale } from "./naat/answer-policy";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Locale = "es" | "en";

const dictionary = {
  es: {
    "nav.search": "Buscar",
    "nav.how": "Cómo funciona",
    "nav.about": "Sobre NAAT",
    "nav.signin": "Iniciar sesión",
    "nav.menu": "Menú",
    "home.headline": "Una pregunta. Todas las inteligencias. Una respuesta.",
    "home.sub":
      "Busca información, compara perspectivas de distintas IA y descubre respuestas respaldadas por fuentes.",
    "home.examples": "Prueba con una pregunta",
    "home.trust.sources": "Con fuentes citadas",
    "home.trust.sources.body":
      "Siempre te mostramos las fuentes para que puedas explorarlas y verificarlas.",
    "home.trust.verified": "Respuestas respaldadas por fuentes",
    "home.trust.verified.body":
      "Información clara, actualizada y contrastada para que puedas confiar.",
    "home.trust.multi": "Comparamos coincidencias y diferencias",
    "home.trust.multi.body":
      "Combinamos múltiples inteligencias para darte una respuesta más completa.",
    "home.trust.clear": "Búsqueda en español",
    "home.trust.clear.body": "Respuestas naturales, claras y útiles, pensadas en tu idioma.",
    "home.tech": "Con la tecnología de las principales IA",
    "home.platform": "Plataforma de Inteligencia Unificada",
    "home.more": "Y más...",
    "home.flow.title": "Todo lo que puedes hacer con Naat",
    "home.flow.search": "Busca",
    "home.flow.search.body": "consulta múltiples inteligencias",
    "home.flow.ask": "Pregunta",
    "home.flow.ask.body": "en tu idioma",
    "home.flow.compare": "Compara",
    "home.flow.compare.body": "múltiples respuestas",
    "home.flow.best": "Obtén",
    "home.flow.best.body": "una respuesta clara y fundamentada",
    "home.flow.all": "Para todos",
    "home.flow.all.body": "Personas, empresas, estudiantes y gobiernos",
    "home.flow.region": "Diseñado para México y Latinoamérica",
    "home.flow.region.body": "Fuentes de México y luego de Latinoamérica",
    "sub.badge": "Novedades de NAAT",
    "sub.title": "Lo que viene, en tu correo.",
    "sub.body":
      "La búsqueda ya está disponible en beta. Suscríbete para recibir novedades sobre futuras funciones.",
    "sub.placeholder": "tu@correo.com",
    "sub.button": "Suscribirme",
    "sub.ok": "¡Listo! Te avisaremos pronto.",
    "sub.invalid": "Escribe un correo válido.",
    "sub.error": "No pudimos guardar tu correo. Inténtalo de nuevo.",
    "sub.contact": "¿Preguntas? Escríbenos a",
    "search.placeholder": "Haz tu pregunta en español...",
    "search.button": "Preguntar",
    "search.voice": "Búsqueda por voz (pronto)",
    "search.maxlength": "Tu pregunta es demasiado larga. Máximo 500 caracteres.",
    "search.empty": "Escribe una pregunta para empezar.",
    "status.title": "NAAT está investigando",
    "status.step.analyze": "Analizando la pregunta",
    "status.step.sources": "Buscando fuentes relevantes",
    "status.step.compare": "Comparando información",
    "status.step.perspectives": "Analizando diferentes perspectivas",
    "status.step.answer": "Preparando la respuesta NAAT",
    "results.answer": "Respuesta NAAT",
    "results.sources": "Fuentes consultadas",
    "results.perspectives": "Perspectivas de las inteligencias",
    "results.how": "¿Cómo llegó NAAT a esta respuesta?",
    "results.how.text":
      "NAAT compara información de múltiples fuentes e inteligencias para identificar coincidencias, diferencias y evidencia relevante.",
    "results.followup": "¿Alguna otra duda? Pregunta de seguimiento:",
    "results.consensus.summary": "Consenso de Inteligencia",
    "results.consensus.points": "Puntos de coincidencia",
    "results.consensus.variations": "Matices y diferencias",
    "results.open": "Abrir fuente",
    "results.agrees": "Coincide en",
    "results.differs": "Difiere en",
    "results.demo": "Modo demostración: respuestas de ejemplo mientras conectamos las APIs.",
    "results.meta.latency": "Tiempo de respuesta",
    "results.meta.category": "Categoría",
    "results.meta.complexity": "Complejidad",
    "agreement.high": "Alta coincidencia",
    "agreement.partial": "Coincidencia parcial",
    "agreement.divergent": "Perspectivas diferentes",
    "feedback.title": "¿Te ayudó esta respuesta?",
    "feedback.yes": "Sí",
    "feedback.no": "No",
    "feedback.prompt": "¿Qué podríamos mejorar?",
    "feedback.send": "Enviar",
    "feedback.thanks": "Gracias por ayudarnos a mejorar NAAT.",
    "error.search.title": "NAAT no pudo completar esta búsqueda.",
    "error.search.body": "Inténtalo nuevamente en unos segundos.",
    "error.retry": "Intentar de nuevo",
    "error.provider":
      "Una de las inteligencias no está disponible en este momento. NAAT continuará con las fuentes disponibles.",
    "empty.sources": "No encontramos suficientes fuentes confiables para responder esta pregunta.",
    "empty.perspectives": "Ninguna inteligencia pudo aportar una perspectiva para esta pregunta.",
    "how.title": "Cómo funciona NAAT",
    "how.sub": "Cinco pasos entre tu pregunta y una respuesta que puedes verificar.",
    "how.1.title": "Pregunta",
    "how.1.body": "Escribes tu pregunta en lenguaje natural, en español o inglés.",
    "how.2.title": "Busca",
    "how.2.body":
      "NAAT busca información en la web con enfoque en México y Latinoamérica. La cobertura depende de las fuentes y servicios disponibles.",
    "how.3.title": "Compara",
    "how.3.body":
      "Los modelos disponibles analizan la pregunta y la evidencia de forma independiente. Algunos proveedores pueden no estar disponibles.",
    "how.4.title": "Contrasta",
    "how.4.body":
      "NAAT sintetiza las perspectivas disponibles con el modelo que pueda responder y contrasta coincidencias y diferencias con las fuentes. El consenso no garantiza la verdad.",
    "how.5.title": "Responde",
    "how.5.body":
      "Recibes una respuesta con enlaces a las fuentes encontradas. Si no hay fuentes, se indica que la respuesta no está verificada.",
    "about.title": "Sobre NAAT",
    "about.headline": "Una nueva forma de buscar y entender información.",
    "about.mission.title": "Misión",
    "about.mission.body":
      "Hacer que cualquier persona pueda entender un tema complejo en su idioma, con evidencia a la vista y sin depender de una sola fuente.",
    "about.how.title": "Cómo lo hacemos",
    "about.how.body":
      "NAAT combina búsqueda web con el análisis de varias inteligencias artificiales y sintetiza una sola respuesta.",
    "about.transparency.title": "Transparencia",
    "about.transparency.body":
      "Mostramos las fuentes y las perspectivas de cada inteligencia. No asignamos puntajes de verdad ni porcentajes inventados.",
    "about.sources.title": "Fuentes",
    "about.sources.body":
      "Cuando se encuentran fuentes, la respuesta incluye enlaces para revisarlas. Sin fuentes, se indica que la respuesta no está verificada.",
    "about.perspectives.title": "Perspectivas",
    "about.perspectives.body":
      "Cuando las inteligencias no coinciden, lo decimos con claridad en lugar de esconder la diferencia.",
    "about.future.title": "Visión",
    "about.future.body":
      "Empezamos en español para América Latina y España, con la intención de sumar más idiomas, fuentes locales e investigación en profundidad.",
    "footer.tagline": "Una pregunta. Todas las inteligencias. Una respuesta.",
    "footer.privacy": "Privacidad",
    "footer.terms": "Términos",
    "footer.rights": "Todos los derechos reservados.",
  },
  en: {
    "nav.search": "Search",
    "nav.how": "How it works",
    "nav.about": "About NAAT",
    "nav.signin": "Sign in",
    "nav.menu": "Menu",
    "home.headline": "One question. All intelligences. One answer.",
    "home.sub":
      "Search information, compare perspectives from different AIs, and discover answers backed by sources.",
    "home.examples": "Try a question",
    "home.trust.sources": "With cited sources",
    "home.trust.sources.body":
      "We always show the sources so you can explore and verify them yourself.",
    "home.trust.verified": "Answers backed by sources",
    "home.trust.verified.body": "Clear, current, cross-checked information you can trust.",
    "home.trust.multi": "Comparing AI perspectives",
    "home.trust.multi.body": "We combine multiple intelligences for a more complete answer.",
    "home.trust.clear": "Natural-language search",
    "home.trust.clear.body": "Useful, direct answers designed to read naturally in your language.",
    "home.tech": "Powered by leading AI systems",
    "home.platform": "Unified Intelligence Platform",
    "home.more": "And more...",
    "home.flow.title": "Everything you can do with Naat",
    "home.flow.search": "Search",
    "home.flow.search.body": "consult multiple intelligences",
    "home.flow.ask": "Ask",
    "home.flow.ask.body": "in your language",
    "home.flow.compare": "Compare",
    "home.flow.compare.body": "multiple answers",
    "home.flow.best": "Get",
    "home.flow.best.body": "a clear and grounded answer",
    "home.flow.all": "For everyone",
    "home.flow.all.body": "People, businesses, students and governments",
    "home.flow.region": "Designed for Mexico and Latin America",
    "home.flow.region.body": "Sources from Mexico, then Latin America",
    "sub.badge": "NAAT updates",
    "sub.title": "What's next, in your inbox.",
    "sub.body": "Search is available in beta. Subscribe for updates about future features.",
    "sub.placeholder": "you@email.com",
    "sub.button": "Subscribe",
    "sub.ok": "Done! We'll be in touch soon.",
    "sub.invalid": "Enter a valid email.",
    "sub.error": "We couldn't save your email. Please try again.",
    "sub.contact": "Questions? Write to us at",
    "search.placeholder": "Ask your question...",
    "search.button": "Ask",
    "search.voice": "Voice search (coming soon)",
    "search.maxlength": "Your question is too long. 500 characters maximum.",
    "search.empty": "Type a question to get started.",
    "status.title": "NAAT is researching",
    "status.step.analyze": "Analyzing the question",
    "status.step.sources": "Finding relevant sources",
    "status.step.compare": "Comparing information",
    "status.step.perspectives": "Analyzing different perspectives",
    "status.step.answer": "Preparing the NAAT answer",
    "results.answer": "NAAT answer",
    "results.sources": "Sources consulted",
    "results.perspectives": "AI perspectives",
    "results.how": "How did NAAT reach this answer?",
    "results.how.text":
      "NAAT compares information from multiple sources and intelligences to identify agreement, differences and relevant evidence.",
    "results.followup": "Any other questions? Ask a follow-up:",
    "results.consensus.summary": "Intelligence Consensus",
    "results.consensus.points": "Agreed points",
    "results.consensus.variations": "Nuances and differences",
    "results.open": "Open source",
    "results.agrees": "Agrees on",
    "results.differs": "Differs on",
    "results.demo": "Demo mode: example answers while the APIs are being connected.",
    "results.meta.latency": "Response time",
    "results.meta.category": "Category",
    "results.meta.complexity": "Complexity",
    "agreement.high": "High agreement",
    "agreement.partial": "Partial agreement",
    "agreement.divergent": "Differing perspectives",
    "feedback.title": "Did this answer help you?",
    "feedback.yes": "Yes",
    "feedback.no": "No",
    "feedback.prompt": "What could we improve?",
    "feedback.send": "Send",
    "feedback.thanks": "Thanks for helping us improve NAAT.",
    "error.search.title": "NAAT couldn't complete this search.",
    "error.search.body": "Please try again in a few seconds.",
    "error.retry": "Try again",
    "error.provider":
      "One of the intelligences is unavailable right now. NAAT will continue with the available sources.",
    "empty.sources": "We couldn't find enough reliable sources to answer this question.",
    "empty.perspectives": "No intelligence was able to contribute a perspective for this question.",
    "how.title": "How NAAT works",
    "how.sub": "Five steps between your question and an answer you can verify.",
    "how.1.title": "Ask",
    "how.1.body": "You write your question in natural language, in Spanish or English.",
    "how.2.title": "Search",
    "how.2.body":
      "NAAT searches the web with a focus on Mexico and Latin America. Coverage depends on available sources and services.",
    "how.3.title": "Compare",
    "how.3.body":
      "Available models independently analyze the question and evidence. Some providers may be unavailable.",
    "how.4.title": "Cross-check",
    "how.4.body":
      "NAAT synthesizes the available perspectives with whichever configured model can answer, and compares agreement and differences against the sources. Consensus does not guarantee truth.",
    "how.5.title": "Answer",
    "how.5.body":
      "You receive an answer with links to retrieved sources. If no sources are found, the answer is marked unverified.",
    "about.title": "About NAAT",
    "about.headline": "A new way to search and understand information.",
    "about.mission.title": "Mission",
    "about.mission.body":
      "Let anyone understand a complex topic in their own language, with the evidence visible and without depending on a single source.",
    "about.how.title": "How we do it",
    "about.how.body":
      "NAAT combines web search with the analysis of several AI systems and synthesizes a single answer.",
    "about.transparency.title": "Transparency",
    "about.transparency.body":
      "We show the sources and each intelligence's perspective. We don't assign truth scores or invented percentages.",
    "about.sources.title": "Sources",
    "about.sources.body":
      "When sources are found, the answer links to them for review. Without sources, the answer is marked unverified.",
    "about.perspectives.title": "Perspectives",
    "about.perspectives.body":
      "When the intelligences disagree, we say so clearly instead of hiding the difference.",
    "about.future.title": "Vision",
    "about.future.body":
      "We start in Spanish for Latin America and Spain, intending to add more languages, local sources and deep research.",
    "footer.tagline": "One question. All intelligences. One answer.",
    "footer.privacy": "Privacy",
    "footer.terms": "Terms",
    "footer.rights": "All rights reserved.",
  },
} as const;

export type TranslationKey = keyof (typeof dictionary)["es"];

type I18nValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
};

const g = globalThis as { __naatI18nContext?: React.Context<I18nValue | null> };
const I18nContext = (g.__naatI18nContext ??= createContext<I18nValue | null>(null));
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialInterfaceLocale);

  useEffect(() => {
    document.documentElement.lang = initialInterfaceLocale();
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale,
      t: (key) => dictionary[locale][key] ?? dictionary.es[key] ?? key,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (ctx) return ctx;
  return {
    locale: "es",
    setLocale: () => {},
    t: (key: TranslationKey) => dictionary.es[key] ?? key,
  };
}
