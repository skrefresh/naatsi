import { useServerFn } from "@tanstack/react-start";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { naatFeedback } from "@/lib/naat/search.functions";
import { cn } from "@/lib/utils";

export function FeedbackBar({ answerId }: { answerId: string }) {
  const { t } = useI18n();
  const sendFeedback = useServerFn(naatFeedback);
  const [rating, setRating] = useState<"up" | "down" | null>(null);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);

  async function choose(next: "up" | "down") {
    setRating(next);
    await sendFeedback({ data: { answerId, rating: next } }).catch(() => undefined);
  }

  async function submitComment() {
    if (!rating) return;
    await sendFeedback({ data: { answerId, rating, comment: comment.trim() || undefined } }).catch(
      () => undefined,
    );
    setSent(true);
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-base font-bold text-foreground">{t("feedback.title")}</h2>
      <div className="mt-3 flex gap-2">
        {(["up", "down"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => choose(option)}
            aria-pressed={rating === option}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              rating === option
                ? "border-brand bg-brand-soft text-brand"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {option === "up" ? <ThumbsUp className="h-4 w-4" /> : <ThumbsDown className="h-4 w-4" />}
            {option === "up" ? t("feedback.yes") : t("feedback.no")}
          </button>
        ))}
      </div>

      {rating && !sent && (
        <div className="mt-4 space-y-3">
          <label className="text-sm text-muted-foreground" htmlFor="naat-feedback-comment">
            {t("feedback.prompt")}
          </label>
          <Textarea
            id="naat-feedback-comment"
            value={comment}
            maxLength={1000}
            onChange={(event) => setComment(event.target.value)}
            className="min-h-24 rounded-xl"
          />
          <Button onClick={submitComment} className="rounded-full px-5">
            {t("feedback.send")}
          </Button>
        </div>
      )}

      {sent && <p className="mt-4 text-sm text-verified">{t("feedback.thanks")}</p>}
    </section>
  );
}
