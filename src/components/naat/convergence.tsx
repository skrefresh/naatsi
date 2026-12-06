import type { LiveAnswerState } from "@/lib/naat/use-live-answer";
import { useI18n } from "@/lib/i18n";

function agreementCopy(level: "high" | "partial" | "divergent" | undefined, es: boolean) {
  if (level === "high") return es ? "Coinciden" : "They agree";
  if (level === "divergent") return es ? "Discrepan" : "They disagree";
  if (level === "partial") return es ? "En parte" : "Partly";
  return es ? "Aún abierto" : "Still open";
}

function cited(text: string) {
  return new Set([...text.matchAll(/\[(\d+)\]/g)].map((match) => Number(match[1])));
}

export function Convergence({ live }: { live: LiveAnswerState }) {
  const { locale } = useI18n();
  const es = locale === "es";
  const prose = live.text.replace(/\n?AGREEMENT:\s*(high|partial|divergent)\s*$/i, "");
  const lights = cited(live.text);
  const voices = live.orbs.slice(0, 3);
  const paths = [
    "M8 24 C 180 24, 250 78, 340 78",
    "M8 78 H 340",
    "M8 132 C 180 132, 250 78, 340 78",
  ];

  return (
    <section
      className="convergence"
      aria-label={es ? "Cómo se forma la respuesta" : "How the answer forms"}
    >
      <figure className="constellation">
        <figcaption className="convergence-kicker">
          {live.sources.length
            ? es
              ? `${live.sources.length} fuentes`
              : `${live.sources.length} sources`
            : es
              ? "Buscando fuentes"
              : "Looking for sources"}
        </figcaption>
        {live.sources.length > 0 && (
          <svg viewBox="0 0 120 70" aria-hidden="true">
            {live.sources.slice(0, 5).map((source, index, list) => {
              const next = list[index + 1];
              if (!next) return null;
              const a = point(index, list.length);
              const b = point(index + 1, list.length);
              return <line key={`${source.id}-line`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
            })}
            {live.sources.slice(0, 5).map((source, index, list) => {
              const spot = point(index, list.length);
              return (
                <circle
                  key={source.id}
                  cx={spot.x}
                  cy={spot.y}
                  r="1.8"
                  className={lights.has(index + 1) ? "is-lit" : undefined}
                />
              );
            })}
          </svg>
        )}
        <ol>
          {live.sources.slice(0, 5).map((source, index) => (
            <li key={source.id}>
              <a
                href={source.url}
                className={lights.has(index + 1) ? "is-lit" : undefined}
                target="_blank"
                rel="noopener noreferrer"
              >
                {index + 1} {source.domain}
              </a>
            </li>
          ))}
        </ol>
      </figure>

      <figure className="thread-braid" aria-label={es ? "Hilos de los modelos" : "Model threads"}>
        <svg viewBox="0 0 640 160" aria-hidden="true">
          <defs>
            <linearGradient id="naat-thread" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#b6e34a" />
              <stop offset="0.35" stopColor="#14b8b8" />
              <stop offset="0.7" stopColor="#3b6bff" />
              <stop offset="1" stopColor="#7c4dff" />
            </linearGradient>
          </defs>
          {(voices.length ? voices : [{ id: "naat" }]).map((voice, index) => (
            <path key={voice.id} d={paths[index] ?? paths[1]} />
          ))}
          <path d="M340 78 H 632" />
        </svg>
        {voices.length > 0 && (
          <ol>
            {voices.map((voice) => (
              <li key={voice.id}>
                <strong>{voice.label}</strong>
                <span>{voice.text.slice(-160)}</span>
              </li>
            ))}
          </ol>
        )}
      </figure>

      <div>
        <p className="convergence-kicker">
          <span className={`agreement-mark is-${live.answer?.agreementLevel ?? "open"}`} />
          {agreementCopy(live.answer?.agreementLevel, es)}
          {live.ttftMs != null && live.ttftMs >= 50
            ? ` · ${(live.ttftMs / 1000).toFixed(1)} s`
            : ""}
        </p>
        {!live.answer && (
          <div className="convergence-prose" aria-live="polite">
            {prose || (es ? "Naat está reuniendo la respuesta…" : "Naat is gathering the answer…")}
          </div>
        )}
      </div>
    </section>
  );
}

function point(index: number, count: number) {
  const span = Math.max(count - 1, 1);
  return { x: 12 + (index / span) * 96, y: 18 + ((index * 17) % 40) };
}
