import type { LiveAnswerState } from "@/lib/naat/use-live-answer";
import { useI18n } from "@/lib/i18n";

function agreementCopy(level: "high" | "partial" | "divergent" | undefined, es: boolean) {
  if (level === "high") return es ? "Coinciden" : "They agree";
  if (level === "divergent") return es ? "Discrepan" : "They disagree";
  if (level === "partial") return es ? "En parte" : "Partly";
  return es ? "Aún abierto" : "Still open";
}

export function Convergence({ live }: { live: LiveAnswerState }) {
  const { locale } = useI18n();
  const es = locale === "es";
  const moving = live.status === "running";
  const converging = live.text.trim().length > 24;
  const prose = live.text.replace(/\n?AGREEMENT:\s*(high|partial|divergent)\s*$/i, "");

  return (
    <section
      className={`convergence${moving ? " is-live" : ""}${converging ? " is-converging" : ""}`}
      aria-label={es ? "Cómo se forma la respuesta" : "How the answer forms"}
    >
      <div className="convergence-sources">
        <p className="convergence-kicker">
          {live.sources.length
            ? es
              ? `${live.sources.length} fuentes`
              : `${live.sources.length} sources`
            : es
              ? "Buscando fuentes"
              : "Looking for sources"}
        </p>
        <ul>
          {live.sources.slice(0, 6).map((source, index) => (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                <span>{index + 1}</span>
                {source.domain}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {live.orbs.length > 0 && (
        <ul className="convergence-orbs">
          {live.orbs.map((orb) => (
            <li key={orb.id} className={orb.done ? "is-done" : undefined}>
              <span className="orb" aria-hidden="true" />
              <p className="orb-label">{orb.label}</p>
              <p className="orb-text">{orb.text.slice(-180)}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="convergence-answer">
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
