import { ArrowDown, Check, Copy, ExternalLink, Sparkles } from "lucide-react";
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useI18n } from "@/lib/i18n";
import type { AgreementLevel, NaatAnswer } from "@/lib/naat/types";
import { cn } from "@/lib/utils";
import { FeedbackBar } from "./feedback-bar";
import { MessageResponse } from '@/components/ai-elements/message';

function AgreementBadge({ level }: { level: AgreementLevel }) {
  const { t } = useI18n();
  const label =
    level === "high" ? t("agreement.high") : level === "partial" ? t("agreement.partial") : t("agreement.divergent");

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold",
        level === "high" && "bg-verified-soft text-verified",
        level === "partial" && "bg-brand-soft text-brand",
        level === "divergent" && "bg-warning-soft text-warning",
      )}
    >
      {label}
    </span>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="font-display text-xs font-bold uppercase text-muted-foreground">
      {children}
    </h2>
  );
}

export function AnswerView({ answer }: { answer: NaatAnswer }) {
  const { t, locale } = useI18n();
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<'answer' | 'sources' | 'models'>('answer');
  const hasSources = answer.sources.length > 0;
  const available = answer.perspectives.filter((p) => p.status === "ok");
  const differences = [...new Set(available.flatMap(p => p.differs))];
  const shared = [...new Set(available.flatMap(p => p.agrees))].filter(point => available.filter(p => p.agrees.includes(point)).length >= 2);
  async function copyAnswer() {
    try { await navigator.clipboard.writeText([answer.headline, ...answer.paragraphs, ...answer.keyPoints, ...answer.sources.map(s => s.url)].join('\n\n')); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }

  return (
    <div className="space-y-10">
      <div className="answer-tabs" role="tablist" aria-label={locale === 'es' ? 'Detalle de respuesta' : 'Answer details'}>
        {([{ id: 'answer', label: locale === 'es' ? 'Respuesta' : 'Answer' }, { id: 'sources', label: `${locale === 'es' ? 'Fuentes' : 'Sources'} · ${answer.sources.length}` }, { id: 'models', label: `${locale === 'es' ? 'Perspectivas' : 'Perspectives'} · ${available.length}` }] as const).map(item => <Button key={item.id} variant="ghost" role="tab" id={`tab-${item.id}`} aria-selected={tab === item.id} aria-controls={`panel-${item.id}`} onClick={() => setTab(item.id)}>{item.label}</Button>)}
      </div>
      {answer.metadata.demoMode && (
        <p className="border-l-2 border-warning bg-warning-soft px-4 py-3 text-sm text-foreground">
          {t("results.demo")}
        </p>
      )}

      {answer.metadata.providerErrors.some((error) => error.endsWith("_unavailable")) && (
        <p className="border-l-2 border-border bg-secondary px-4 py-3 text-sm text-muted-foreground">
          {t("error.provider")}
        </p>
      )}

      {/* NAAT answer */}
      <section className="answer-panel" hidden={tab !== 'answer'} role="tabpanel" id="panel-answer" aria-labelledby="tab-answer">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>{t("results.answer")}</SectionTitle>
          <div className="flex items-center gap-2"><AgreementBadge level={answer.agreementLevel} /><Button variant="ghost" size="icon" aria-label={locale === 'es' ? 'Copiar respuesta' : 'Copy answer'} title={locale === 'es' ? 'Copiar respuesta' : 'Copy answer'} onClick={copyAnswer}>{copied ? <Check /> : <Copy />}</Button></div>
        </div>
        <article className="mt-4 border-y border-border py-6 sm:py-8">
          <h3 className="gradient-lead font-display text-2xl font-medium leading-snug sm:text-3xl">
            {answer.headline}
          </h3>
          <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-foreground/90">
            {answer.paragraphs.map((paragraph) => (
              <MessageResponse key={paragraph}>{paragraph}</MessageResponse>
            ))}
          </div>
          <ul className="mt-5 space-y-2">
            {answer.keyPoints.map((point) => (
              <li key={point} className="flex gap-2 text-[15px] text-foreground/90">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          {answer.highlight && (
            <p className="mt-5 flex gap-2 border-l-2 border-brand bg-brand-soft px-4 py-3 text-sm font-medium text-foreground">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              {answer.highlight}
            </p>
          )}
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
            <div>
              <dt className="inline font-semibold">{t("results.meta.latency")}: </dt>
              <dd className="inline">{(answer.metadata.latencyMs / 1000).toFixed(1)} s</dd>
            </div>
            <div>
              <dt className="inline font-semibold">{t("results.meta.category")}: </dt>
              <dd className="inline">{answer.plan.category}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">{t("results.meta.complexity")}: </dt>
              <dd className="inline">{answer.plan.complexity}</dd>
            </div>
          </dl>
        </article>
      </section>

      {/* Sources */}
      <section className="answer-panel" hidden={tab !== 'sources'} role="tabpanel" id="panel-sources" aria-labelledby="tab-sources">
        <h2 className="text-lg font-semibold">{t("results.sources")}</h2>
        {hasSources ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {answer.sources.map((source) => (
              <a
                key={source.id}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="source-tile group flex flex-col gap-4 border border-border"
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <img
                    src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(source.domain)}&sz=32`}
                    alt=""
                    className="h-4 w-4 rounded"
                    loading="lazy"
                  />
                  {source.domain}
                  {source.publishedAt && <span className="font-normal">· {source.publishedAt}</span>}
                </span>
                <span>
                  <span className="block font-semibold leading-snug text-foreground">{source.title}</span>
                  <span className="mt-1 block line-clamp-3 text-sm text-muted-foreground">{source.snippet}</span>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand">
                    {t("results.open")} <ExternalLink className="h-3.5 w-3.5" />
                  </span>
                </span>
              </a>
            ))}
          </div>
        ) : (
          <p className="mt-4 border-y border-border py-5 text-sm text-muted-foreground">
            {t("empty.sources")}
          </p>
        )}
      </section>

      {/* Consensus Summary */}
      {(shared.length > 0 || differences.length > 0) && <section hidden={tab !== 'answer'} className="border-y border-border py-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-5 w-5 text-brand" />
          <h2 className="font-display text-base font-bold text-foreground">
            {t("results.consensus.summary")}
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-verified mb-2">{t("results.consensus.points")}</h4>
            <ul className="space-y-2 text-sm text-foreground/90">
              {shared.slice(0, 4).map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-2 shrink-0 rounded-full bg-verified" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          {differences.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-warning mb-2">{t("results.consensus.variations")}</h4>
              <ul className="space-y-2 text-sm text-foreground/90">
                {differences.slice(0, 4).map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1.5 h-1 w-2 shrink-0 rounded-full bg-warning" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>}

      <section className="answer-panel" hidden={tab !== 'models'} role="tabpanel" id="panel-models" aria-labelledby="tab-models">
        <h2 className="text-lg font-semibold">{t("results.perspectives")} <span className="ml-2 text-sm text-muted-foreground">{available.length}/{answer.perspectives.length}</span></h2>
        {available.length > 0 ? (
          <div className="mt-4 border-t border-border">
            {available.map((perspective) => (
              <div key={perspective.provider} className="border-b border-border py-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-foreground flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-brand/40" />
                    {perspective.providerLabel}
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    {(perspective.latencyMs / 1000).toFixed(1)} s
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{perspective.summary}</p>
                {perspective.agrees.length > 0 && <p className="mt-4 text-xs font-bold text-verified">
                  {t("results.agrees")}
                </p>}
                <ul className="mt-1.5 space-y-1.5 text-sm text-foreground/90">
                  {perspective.agrees.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-verified" />
                      {item}
                    </li>
                  ))}
                </ul>
                {perspective.differs.length > 0 && (
                  <>
                    <p className="mt-4 text-xs font-bold uppercase tracking-wider text-warning">
                      {t("results.differs")}
                    </p>
                    <ul className="mt-1.5 space-y-1.5 text-sm text-foreground/90">
                      {perspective.differs.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 border-y border-border py-5 text-sm text-muted-foreground">
            {t("empty.perspectives")}
          </p>
        )}
        {answer.perspectives.filter(p => p.status !== 'ok').map(p => <p key={p.provider} className="mt-3 text-xs text-muted-foreground">{p.providerLabel} · {locale === 'es' ? 'No disponible en esta búsqueda' : 'Unavailable for this search'}</p>)}
      </section>

      {/* Synthesis explainer */}
      <details className="border-t border-border pt-5">
        <summary className="cursor-pointer text-sm text-muted-foreground">{t("results.how")}</summary>
        <SectionTitle>{t("results.how")}</SectionTitle>
        <div className="mt-4 border-y border-border py-6">
          <div className="flex flex-col items-center gap-2 text-sm font-semibold text-foreground">
            <Chip>{t("results.sources")}</Chip>
            <ArrowDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <div className="flex flex-wrap justify-center gap-2">
              {available.map((perspective) => (
                <Chip key={perspective.provider}>{perspective.providerLabel}</Chip>
              ))}
            </div>
            <ArrowDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Chip>{answer.language === "es" ? "Comparación" : "Comparison"}</Chip>
            <ArrowDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span className="rounded-md bg-primary px-4 py-1.5 text-primary-foreground">Naat</span>
          </div>
          <p className="mt-5 text-center text-sm text-muted-foreground">{t("results.how.text")}</p>
        </div>
      </details>

      <FeedbackBar answerId={answer.id} />
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-border bg-secondary px-4 py-1.5 text-sm font-semibold text-foreground">
      {children}
    </span>
  );
}

