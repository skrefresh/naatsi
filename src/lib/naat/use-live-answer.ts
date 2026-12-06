import { useEffect, useState } from "react";
import { readAskStream } from "./live-events";
import type { NaatAnswer, NaatSource } from "./types";

export type LiveOrb = { id: string; label: string; text: string; done: boolean };

export type LiveAnswerState = {
  status: "idle" | "running" | "done" | "error";
  sources: NaatSource[];
  orbs: LiveOrb[];
  text: string;
  answer: NaatAnswer | null;
  error: string;
  ttftMs: number | null;
};

const idle: LiveAnswerState = {
  status: "idle",
  sources: [],
  orbs: [],
  text: "",
  answer: null,
  error: "",
  ttftMs: null,
};

function visibleText(text: string) {
  return text.replace(/\n?AGREEMENT:\s*(high|partial|divergent)\s*$/i, "").trim();
}

export function useLiveAnswer(question: string, previous: string, attempt = 0) {
  const [state, setState] = useState<LiveAnswerState>(idle);

  useEffect(() => {
    const trimmed = question.trim();
    if (trimmed.length < 3) {
      setState(idle);
      return;
    }
    const controller = new AbortController();
    const started = performance.now();
    let ttft: number | null = null;
    setState({ ...idle, status: "running" });
    const remote = import.meta.env["VITE_NAAT_API_URL"] as string | undefined;
    const url = remote || "/api/public/ask";
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify({
        question: trimmed,
        ...(previous.trim().length >= 3 ? { previousQuestion: previous.trim() } : {}),
      }),
      signal: controller.signal,
    })
      .then(async (response) => {
        const type = response.headers.get("content-type") ?? "";
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { message?: string } | null;
          throw new Error(body?.message || "answer_failed");
        }
        if (type.includes("application/json")) {
          const answer = (await response.json()) as NaatAnswer;
          setState({
            status: "done",
            sources: answer.sources,
            orbs: [],
            text: [answer.headline, ...answer.paragraphs].join("\n\n"),
            answer,
            error: "",
            ttftMs: answer.metadata.ttftMs ?? Math.round(performance.now() - started),
          });
          return;
        }
        await readAskStream(response, {
          sources: ({ sources }) => setState((current) => ({ ...current, sources })),
          perspective: ({ provider, label, delta, text, done }) =>
            setState((current) => {
              const orbs = [...current.orbs];
              const index = orbs.findIndex((orb) => orb.id === provider);
              const previousOrb = index >= 0 ? orbs[index] : undefined;
              const next = {
                id: provider,
                label: label || previousOrb?.label || provider,
                text: text ?? `${previousOrb?.text ?? ""}${delta ?? ""}`,
                done: done ?? previousOrb?.done ?? false,
              };
              if (index >= 0) orbs[index] = next;
              else orbs.push(next);
              return { ...current, orbs };
            }),
          token: ({ delta }) =>
            setState((current) => {
              if (ttft == null) {
                ttft = Math.round(performance.now() - started);
                console.info(JSON.stringify({ event: "naat_client_timing", ttftMs: ttft }));
              }
              return { ...current, text: current.text + delta, ttftMs: ttft };
            }),
          done: (answer) =>
            setState((current) => ({
              ...current,
              status: "done",
              answer,
              sources: answer.sources,
              text:
                visibleText(current.text) || [answer.headline, ...answer.paragraphs].join("\n\n"),
              ttftMs: current.ttftMs ?? answer.metadata.ttftMs ?? 0,
            })),
          error: ({ message }) =>
            setState((current) => ({ ...current, status: "error", error: message })),
        });
        setState((current) =>
          current.status === "running"
            ? {
                ...current,
                status: current.answer ? "done" : "error",
                error: current.error || "answer_failed",
              }
            : current,
        );
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : "answer_failed";
        setState((current) => ({ ...current, status: "error", error: message }));
      });
    return () => controller.abort();
  }, [question, previous, attempt]);

  return state;
}
