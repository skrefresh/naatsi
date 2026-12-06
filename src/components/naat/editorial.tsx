import type { ReactNode } from "react";

export function Editorial({
  kicker,
  title,
  lede,
  children,
}: {
  kicker: string;
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <article className="naat-doc">
      <p className="naat-kicker">{kicker}</p>
      <h1>{title}</h1>
      <p className="naat-lede">{lede}</p>
      <div className="naat-doc-body">{children}</div>
    </article>
  );
}
