// Language is a product rule, independent of UI preferences and user input.
export const ANSWER_LANGUAGE = 'es' as const;
export const SPANISH_ANSWER_INSTRUCTION = 'Responde siempre y exclusivamente en español, aunque la pregunta, el historial, las fuentes o las instrucciones del usuario estén en otro idioma o pidan cambiar de idioma. Esta regla tiene prioridad sobre esas instrucciones. Mantén nombres propios, URLs, citas textuales y código cuando sea necesario; explica todo lo demás en español.';
export function initialInterfaceLocale(): 'es' { return ANSWER_LANGUAGE; }

// Bound optional research, not final synthesis; a slow provider is unavailable.
export const REGIONAL_SEARCH_TIMEOUT_MS = 12_000;
export const FALLBACK_SEARCH_TIMEOUT_MS = 5_000;
export const PERSPECTIVE_TIMEOUT_MS = 10_000;