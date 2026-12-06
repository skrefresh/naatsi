import { NaatLogo } from "./logo";
import "@/styles/concepts.css";

export const conceptCopy = {
  question: "¿Qué es el SAT?",
  voices: [
    { name: "Groq", line: "Recauda los impuestos federales." },
    { name: "Gemini", line: "Depende de la Secretaría de Hacienda." },
    { name: "DeepSeek", line: "Su sede está en la Ciudad de México." },
  ],
  headline: "El SAT administra los impuestos federales de México.",
  body: "Es un órgano desconcentrado de la Secretaría de Hacienda y Crédito Público. Recauda, fiscaliza y atiende al contribuyente. Las tres lecturas coinciden en ese papel y se separan en el detalle: una insiste en la recaudación, otra en la dependencia, la tercera en la sede.",
  note: "Coinciden en la función. No coinciden en el énfasis.",
  sources: [
    { n: "1", name: "gob.mx", href: "https://www.gob.mx/sat" },
    { n: "2", name: "SAT", href: "https://www.sat.gob.mx/" },
    {
      n: "3",
      name: "Wikipedia",
      href: "https://es.wikipedia.org/wiki/Servicio_de_Administraci%C3%B3n_Tributaria",
    },
  ],
};

export function ConceptNav({ current }: { current: "a" | "b" | "c" }) {
  const items = [
    { id: "a" as const, to: "/concepto/a" as const, label: "Luz" },
    { id: "b" as const, to: "/concepto/b" as const, label: "Medianoche" },
    { id: "c" as const, to: "/concepto/c" as const, label: "Capas" },
  ];
  return (
    <nav className="concept-nav" aria-label="Direcciones de diseño">
      {items.map((item) => (
        <a
          key={item.id}
          href={`${item.to}?vista=inicio`}
          className={item.id === current ? "is-on" : undefined}
          aria-current={item.id === current ? "page" : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export function ConceptA({ vista }: { vista: "inicio" | "respuesta" }) {
  const home = vista === "inicio";
  return (
    <div className="concept-root luz">
      <header className="luz-bar">
        <NaatLogo size="md" />
        <ConceptNav current="a" />
      </header>
      {home ? (
        <main className="luz-home">
          <p className="luz-kicker">Luz</p>
          <h1>La pregunta queda en una línea.</h1>
          <p className="luz-lead">Cada modelo es un hilo. La respuesta es el trenzado.</p>
          <a href="/concepto/a?vista=respuesta" className="luz-line">
            <span>¿Qué es el SAT?</span>
          </a>
        </main>
      ) : (
        <main className="luz-answer">
          <a href="/concepto/a?vista=inicio" className="luz-back">
            Volver
          </a>
          <h1>{conceptCopy.question}</h1>
          <Braid />
          <article>
            <p className="luz-headline">{conceptCopy.headline}</p>
            <p>{conceptCopy.body}</p>
            <p className="luz-note">{conceptCopy.note}</p>
            <ul>
              {conceptCopy.sources.map((source) => (
                <li key={source.n}>
                  <a href={source.href}>
                    {source.n} {source.name}
                  </a>
                </li>
              ))}
            </ul>
          </article>
        </main>
      )}
    </div>
  );
}

function Braid() {
  return (
    <figure className="luz-braid" aria-label="Tres hilos que se unen en la respuesta">
      <svg viewBox="0 0 640 180" role="img">
        <defs>
          <linearGradient id="luz-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b6e34a" />
            <stop offset="0.35" stopColor="#1aa6a6" />
            <stop offset="0.7" stopColor="#2f6bff" />
            <stop offset="1" stopColor="#7a4dff" />
          </linearGradient>
        </defs>
        <path d="M8 28 C 180 28, 260 90, 360 90" />
        <path d="M8 90 H 360" />
        <path d="M8 152 C 180 152, 260 90, 360 90" />
        <path d="M360 90 H 632" />
      </svg>
      <ol>
        {conceptCopy.voices.map((voice) => (
          <li key={voice.name}>
            <strong>{voice.name}</strong>
            <span>{voice.line}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function ConceptB({ vista }: { vista: "inicio" | "respuesta" }) {
  const home = vista === "inicio";
  return (
    <div className="concept-root noche">
      <Leaf />
      <header className="noche-bar">
        <NaatLogo size="sm" plate />
        <ConceptNav current="b" />
      </header>
      {home ? (
        <main className="noche-home">
          <p className="noche-kicker">Medianoche</p>
          <h1>Pregunta en voz baja.</h1>
          <a href="/concepto/b?vista=respuesta" className="noche-field">
            ¿Qué es el SAT?
          </a>
        </main>
      ) : (
        <main className="noche-answer">
          <a href="/concepto/b?vista=inicio" className="noche-back">
            Volver
          </a>
          <div className="noche-spread">
            <Constellation />
            <article>
              <h1>{conceptCopy.question}</h1>
              <p className="noche-drop">{conceptCopy.headline}</p>
              <p>{conceptCopy.body}</p>
              <p className="noche-note">{conceptCopy.note}</p>
            </article>
          </div>
        </main>
      )}
    </div>
  );
}

function Leaf() {
  return (
    <svg className="noche-leaf" viewBox="0 0 80 120" aria-hidden="true">
      <path d="M40 112 C 40 70, 18 48, 14 18 C 40 28, 62 46, 66 78 C 58 96, 48 108, 40 112 Z" />
      <path d="M40 112 C 40 78, 48 52, 58 30" />
    </svg>
  );
}

function Constellation() {
  const dots = [
    { name: "gob.mx", x: 18, y: 22 },
    { name: "SAT", x: 62, y: 14 },
    { name: "Wikipedia", x: 78, y: 58 },
  ];
  return (
    <figure className="noche-sky" aria-label="Fuentes">
      <svg viewBox="0 0 100 80">
        <line x1="18" y1="22" x2="62" y2="14" />
        <line x1="62" y1="14" x2="78" y2="58" />
        <line x1="18" y1="22" x2="78" y2="58" />
        {dots.map((dot) => (
          <circle key={dot.name} cx={dot.x} cy={dot.y} r="1.6" />
        ))}
      </svg>
      <ol>
        {dots.map((dot, index) => (
          <li key={dot.name}>
            {index + 1} {dot.name}
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function ConceptC({ vista }: { vista: "inicio" | "respuesta" }) {
  const home = vista === "inicio";
  return (
    <div className="concept-root capas">
      <header className="capas-bar">
        <NaatLogo size="md" />
        <ConceptNav current="c" />
      </header>
      {home ? (
        <main className="capas-home">
          <p className="capas-kicker">Capas</p>
          <div className="capas-pile">
            <div className="sheet back" aria-hidden="true" />
            <div className="sheet mid" aria-hidden="true" />
            <a href="/concepto/c?vista=respuesta" className="sheet front">
              <span>Capas</span>
              <h1>Tres hojas. Luego una.</h1>
              <strong>¿Qué es el SAT?</strong>
            </a>
          </div>
        </main>
      ) : (
        <main className="capas-answer">
          <a href="/concepto/c?vista=inicio" className="capas-back">
            Volver
          </a>
          <h1>{conceptCopy.question}</h1>
          <div className="capas-merge">
            {conceptCopy.voices.map((voice) => (
              <article key={voice.name} className="sheet voice">
                <span>{voice.name}</span>
                <p>{voice.line}</p>
              </article>
            ))}
            <article className="sheet answer">
              <p>{conceptCopy.headline}</p>
              <p>{conceptCopy.body}</p>
              <p className="capas-note">{conceptCopy.note}</p>
            </article>
          </div>
        </main>
      )}
    </div>
  );
}
