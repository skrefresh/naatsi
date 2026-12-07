import type { ReactNode } from "react";
import type { NaatAnswer } from "@/lib/naat/types";
import { AnswerColumn } from "./answer-column";

export function AnswerView({
  answer,
  actions,
  related,
  note,
}: {
  answer: NaatAnswer;
  actions?: ReactNode;
  related?: Array<{ label: string; onSelect: () => void }>;
  note?: string;
}) {
  return (
    <AnswerColumn
      question={answer.question}
      prose={[answer.headline, ...answer.paragraphs].filter(Boolean).join("\n\n")}
      sources={answer.sources}
      perspectives={answer.perspectives}
      keyPoints={answer.keyPoints}
      {...(actions ? { actions } : {})}
      {...(related ? { related } : {})}
      {...(note ? { note } : {})}
    />
  );
}
