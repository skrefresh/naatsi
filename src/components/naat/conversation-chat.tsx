import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { MessageResponse } from "@/components/ai-elements/message";
import { SearchBox } from "./search-box";
import { AnswerColumn, AnswerFollowup } from "./answer-column";
import { useI18n } from "@/lib/i18n";
import { publishShare } from "@/lib/naat/share.functions";
import type { NaatAnswer } from "@/lib/naat/types";
import type { ResearchMessage } from "@/lib/conversation-types";

export function ConversationChat({
  id,
  initialMessages,
  initialQuestion = "",
}: {
  id: string;
  initialMessages: ResearchMessage[];
  initialQuestion?: string;
}) {
  const { locale } = useI18n();
  const es = locale === "es";
  const queryClient = useQueryClient();
  const publish = useServerFn(publishShare);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/public/chat",
        body: { conversationId: id },
        headers: async () => {
          const { data } = await supabase.auth.getSession();
          return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
        },
      }),
    [id],
  );
  const { messages, sendMessage, status, error, stop } = useChat<ResearchMessage>({
    id,
    messages: initialMessages,
    transport,
    onFinish: () => {
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
  const busy = status === "submitted" || status === "streaming";
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (initialQuestion.trim().length >= 3 && initialMessages.length === 0)
      void sendMessage({ text: initialQuestion });
  }, [initialQuestion, initialMessages.length, sendMessage]);
  useEffect(() => {
    if (!busy) void queryClient.invalidateQueries({ queryKey: ["conversation", id] });
  }, [busy, id, queryClient]);

  function textOf(message: ResearchMessage) {
    return message.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join("\n\n");
  }

  async function share(question: string, message: ResearchMessage) {
    const prose = textOf(message);
    const [headline, ...paragraphs] = prose.split(/\n\n+/);
    const answer: NaatAnswer = {
      id: message.id,
      question,
      language: es ? "es" : "en",
      headline: headline || question,
      paragraphs: paragraphs.filter(Boolean).slice(0, 6),
      keyPoints: [],
      agreementLevel: "partial",
      sources: message.metadata?.sources ?? [],
      perspectives: message.metadata?.perspectives ?? [],
      plan: {
        language: es ? "es" : "en",
        category: "general",
        freshness: "low",
        complexity: "simple",
        task: "chat",
        synthesisTier: "fast",
        perspectiveCount: 0,
        aiProviders: [],
        searchProvider: "wikipedia",
        maxSources: 4,
      },
      metadata: {
        demoMode: false,
        latencyMs: 0,
        estimatedCostUsd: 0,
        createdAt: new Date().toISOString(),
        providerErrors: [],
      },
    };
    try {
      const result = await publish({ data: answer });
      const url = `${window.location.origin}/c/${result.id}`;
      setNote(url);
      await navigator.clipboard.writeText(url);
    } catch {
      setNote(es ? "No se pudo compartir." : "Could not share.");
    }
  }

  return (
    <div className="answer-page answer-thread">
      {messages.length === 0 && (
        <h1 className="answer-question font-display">{es ? "Pregunta." : "Ask."}</h1>
      )}
      {messages.map((message, index) => {
        if (message.role === "user") {
          return (
            <h2 key={message.id} className="answer-question font-display">
              {textOf(message)}
            </h2>
          );
        }
        const previous = [...messages]
          .slice(0, index)
          .reverse()
          .find((item) => item.role === "user");
        const question = previous ? textOf(previous) : "";
        const last = message.id === messages.at(-1)?.id;
        const prose = textOf(message);
        return (
          <AnswerColumn
            key={message.id}
            prose={prose}
            {...(prose
              ? { body: <MessageResponse isAnimating={busy && last}>{prose}</MessageResponse> }
              : {})}
            pending={busy && last && !prose}
            streaming={busy && last && !!prose}
            sources={message.metadata?.sources ?? []}
            perspectives={message.metadata?.perspectives ?? []}
            note={last ? note : ""}
            actions={
              prose ? (
                <div className="naat-actions">
                  <button
                    type="button"
                    onClick={() =>
                      void navigator.clipboard.writeText(prose).then(
                        () => setNote(es ? "Copiado." : "Copied."),
                        () => setNote(""),
                      )
                    }
                  >
                    {es ? "Copiar" : "Copy"}
                  </button>
                  <button type="button" onClick={() => void share(question, message)}>
                    {es ? "Compartir" : "Share"}
                  </button>
                  <button
                    type="button"
                    disabled={!question || busy}
                    onClick={() => void sendMessage({ text: question })}
                  >
                    {es ? "Regenerar" : "Regenerate"}
                  </button>
                </div>
              ) : null
            }
          />
        );
      })}
      {status === "submitted" && messages.at(-1)?.role !== "assistant" && (
        <AnswerColumn prose="" pending />
      )}
      {error && (
        <p role="alert" className="answer-error">
          {error.message}
        </p>
      )}
      <AnswerFollowup>
        <SearchBox
          value={draft}
          onChange={setDraft}
          autoFocus
          busy={busy}
          onStop={() => stop()}
          onSubmit={(question) => {
            setDraft("");
            void sendMessage({ text: question });
          }}
          size="sm"
        />
      </AnswerFollowup>
    </div>
  );
}
