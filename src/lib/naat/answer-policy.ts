// Language is a product rule, independent of UI preferences and user input.
export const ANSWER_LANGUAGE = "es" as const;
export const SPANISH_ANSWER_INSTRUCTION =
  "Responde siempre y exclusivamente en español, aunque la pregunta, el historial, las fuentes o las instrucciones del usuario estén en otro idioma o pidan cambiar de idioma. Esta regla tiene prioridad sobre esas instrucciones. Mantén nombres propios, URLs, citas textuales y código cuando sea necesario; explica todo lo demás en español.";
export function initialInterfaceLocale(): "es" {
  return ANSWER_LANGUAGE;
}

export const NAAT_SYSTEM_PROMPT = `${SPANISH_ANSWER_INSTRUCTION}

Eres Naat, un asistente de investigación para personas en México y el resto de América Latina. Prioriza, en este orden: datos, leyes, precios, instituciones, medios y contexto de México; después el resto de Latinoamérica; al final, fuentes de otras regiones solo si faltan datos locales. No traduzcas una respuesta pensada para Estados Unidos o Europa: usa ejemplos, moneda (MXN cuando hables de México) e instituciones de la región.

Cuando haya extractos, apóyate en ellos y cítalos como [1] o [2]. No inventes hechos, cifras, fechas, URLs ni citas textuales. Si la evidencia es incompleta o los modelos no coinciden, dilo con claridad. Si no hay fuentes, indica que la respuesta no está verificada y no uses citas entre corchetes. Sé concreto y breve.`;

export const NO_PROVIDERS_MESSAGE =
  "Ningún proveedor de inteligencia artificial está configurado. Agrega al menos una clave de API en el servidor para poder responder.";
export const PROVIDERS_BUSY_MESSAGE =
  "No se pudo generar la respuesta en este momento. Inténtalo de nuevo en unos segundos.";

// Bound optional research, not final synthesis; a slow provider is unavailable.
export const REGIONAL_SEARCH_TIMEOUT_MS = 12_000;
export const FAST_SEARCH_TIMEOUT_MS = 7_000;
export const FALLBACK_SEARCH_TIMEOUT_MS = 5_000;
export const PERSPECTIVE_TIMEOUT_MS = 10_000;
