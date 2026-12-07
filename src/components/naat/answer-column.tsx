import type { ReactNode } from "react";
import type { NaatPerspective, NaatSource } from "@/lib/naat/types";
import { useI18n } from "@/lib/i18n";

export function AnswerColumn({
  question,
  context,
  prose,
  body,
  pending = false,
  streaming = false,
  sources = [],
  perspectives = [],
  keyPoints = [],
  actions,
  related = [],
  note,
}: {
  question?: string;
  context?: string;
  prose: string;
  body?: ReactNode;
  pending?: boolean;
  streaming?: boolean;
  sources?: NaatSource[];
  perspectives?: NaatPerspective[];
  keyPoints?: string[];
  actions?: ReactNode;
  related?: Array<{ label: string; onSelect: () => void }>;
  note?: string;
}) {
  const { locale } = useI18n();
  const es = locale === "es";
  const voices = perspectives.filter((item) => item.status === "ok");

  return (
    <article className="answer-column">
      {context && (
        <p className="answer-context">
          {es ? "En relación con" : "Following up on"} {context}
        </p>
      )}
      {question && <h1 className="answer-question font-display">{question}</h1>}
      {pending && <AnswerShimmer label={es ? "Reuniendo la respuesta" : "Gathering the answer"} />}
      {(body || prose) && (
        <div className={`answer-prose${streaming ? " is-streaming" : ""}`}>
          {body ?? <Prose text={prose} sourceCount={sources.length} />}
        </div>
      )}
      {keyPoints.length > 0 && (
        <ul className="answer-points">
          {keyPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
      {actions}
      {note && (
        <p role="status" className="answer-note">
          {note}
        </p>
      )}
      {sources.length > 0 && (
        <ul className="source-chips">
          {sources.map((source, index) => (
            <li key={source.id}>
              <a
                id={`fuente-${index + 1}`}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Favicon domain={source.domain} />
                <span>{index + 1}</span>
                {source.domain}
              </a>
            </li>
          ))}
        </ul>
      )}
      {voices.length > 0 && (
        <details className="answer-models">
          <summary>{es ? "Cómo lo compararon los modelos" : "How the models compared it"}</summary>
          <ol>
            {voices.map((voice) => (
              <li key={voice.provider}>
                <strong>{voice.providerLabel}</strong>
                <p>{voice.summary}</p>
              </li>
            ))}
          </ol>
        </details>
      )}
      {related.length > 0 && (
        <ul className="answer-related">
          {related.map((item) => (
            <li key={item.label}>
              <button type="button" onClick={item.onSelect}>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function Prose({ text, sourceCount }: { text: string; sourceCount: number }) {
  const blocks = text
    .replace(/\n?AGREEMENT:\s*(high|partial|divergent)\s*$/i, "")
    .split(/\n\n+/)
    .map((block) => block.trim())
    .filter(Boolean);
  return blocks.map((block) => (
    <p key={block}>
      {block.split(/(\[\d+\])/g).map((part, index) => {
        const cite = /^\[(\d+)\]$/.exec(part);
        const n = cite ? Number(cite[1]) : 0;
        if (cite && n >= 1 && n <= sourceCount) {
          return (
            <a key={`${part}-${index}`} href={`#fuente-${n}`}>
              {part}
            </a>
          );
        }
        return <span key={`${part}-${index}`}>{part}</span>;
      })}
    </p>
  ));
}

function Favicon({ domain }: { domain: string }) {
  const letter = domain
    .replace(/^www\./, "")
    .slice(0, 1)
    .toUpperCase();
  return (
    <span className="source-favicon" aria-hidden="true">
      <img
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`}
        alt=""
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
      {letter}
    </span>
  );
}

export function AnswerShimmer({ label }: { label: string }) {
  return (
    <div className="answer-shimmer" role="status" aria-label={label}>
      <span />
      <span />
      <span />
    </div>
  );
}

export function AnswerFollowup({ children }: { children: ReactNode }) {
  return <div className="answer-followup">{children}</div>;
}
