import { createFileRoute } from "@tanstack/react-router";
import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from "ai";
import { z } from "zod";
import { authenticateConversationRequest } from "@/lib/conversation-auth.server";
import {
  NAAT_SYSTEM_PROMPT,
  NO_PROVIDERS_MESSAGE,
  PROVIDERS_BUSY_MESSAGE,
} from "@/lib/naat/answer-policy";
import { collectPerspectives } from "@/lib/naat/perspectives.server";
import { retrieveSources } from "@/lib/naat/pipeline.server";
import { headstartMs } from "@/lib/naat/question-key";
import { planQuery } from "@/lib/naat/router";
import { logNaatTiming } from "@/lib/naat/timing";
import type { ChatTurn } from "@/lib/naat/provider-catalog";
import { NaatProviderError } from "@/lib/naat/provider-health";
import { hasConfiguredProvider, streamWithFallback } from "@/lib/naat/providers.server";
import type { Json } from "@/integrations/supabase/types";
import type { ResearchMessage } from "@/lib/conversation-types";

function conversationTurns(messages: UIMessage[]): ChatTurn[] {
  return messages.slice(-12).flatMap((message) => {
    if (message.role !== "user" && message.role !== "assistant") return [];
    const content = message.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text ?? "")
      .join("\n")
      .trim();
    if (!content) return [];
    return [{ role: message.role, content }];
  });
}

export const Route = createFileRoute("/api/public/chat")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin)
          return new Response("Forbidden", { status: 403 });
        const auth = await authenticateConversationRequest(request);
        if (!auth)
          return new Response("Inicia sesión para guardar tus conversaciones.", { status: 401 });
        const input = z
          .object({
            conversationId: z.string().uuid(),
            messages: z
              .array(
                z.object({
                  id: z.string().min(1),
                  role: z.enum(["user", "assistant", "system"]),
                  parts: z.array(
                    z.object({ type: z.string(), text: z.string().optional() }).passthrough(),
                  ),
                }),
              )
              .min(1),
          })
          .safeParse(await request.json().catch(() => null));
        if (!input.success) return new Response("Solicitud no válida.", { status: 400 });
        const last = input.data.messages.at(-1);
        const question =
          last?.parts
            .filter((part) => part.type === "text")
            .map((part) => part.text ?? "")
            .join("\n")
            .trim() ?? "";
        if (!last || last.role !== "user" || question.length < 3 || question.length > 500) {
          return new Response("La pregunta debe tener entre 3 y 500 caracteres.", { status: 400 });
        }
        if (!hasConfiguredProvider()) return new Response(NO_PROVIDERS_MESSAGE, { status: 503 });
        const { client, userId } = auth;
        const thread = await client
          .from("conversations")
          .select("id")
          .eq("id", input.data.conversationId)
          .eq("user_id", userId)
          .maybeSingle();
        if (!thread.data || thread.error)
          return new Response("Conversación no disponible.", { status: 404 });
        const threadId = thread.data.id;
        const stored = await client
          .from("conversation_messages")
          .select("message")
          .eq("conversation_id", threadId)
          .eq("user_id", userId)
          .order("created_at");
        if (stored.error)
          return new Response("No se pudieron cargar los mensajes.", { status: 500 });
        const messages: UIMessage[] = [
          ...stored.data.map((row) => row.message as unknown as UIMessage),
          { id: last.id, role: "user", parts: [{ type: "text", text: question }] },
        ];
        const saved = await client.from("conversation_messages").insert({
          conversation_id: thread.data.id,
          user_id: userId,
          message: messages.at(-1) as unknown as Json,
        });
        if (saved.error) return new Response("No se pudo guardar tu pregunta.", { status: 500 });
        const title = stored.data.length === 0 ? question.slice(0, 100) : undefined;
        const updated = await client
          .from("conversations")
          .update({ ...(title ? { title } : {}), updated_at: new Date().toISOString() })
          .eq("id", thread.data.id)
          .eq("user_id", userId);
        if (updated.error)
          return new Response("No se pudo actualizar la conversación.", { status: 500 });
        try {
          const previous = messages
            .slice(-7, -1)
            .map((message) =>
              message.parts
                .filter((part) => part.type === "text")
                .map((part) => part.text)
                .join(" "),
            )
            .join("\n")
            .slice(-6000);
          const plan = planQuery(question, "chat");
          const researchQuestion = previous
            ? `Contexto de la conversación: ${previous}\nPregunta actual: ${question}`
            : question;
          const askedAt = Date.now();
          const searchPromise = retrieveSources(researchQuestion, plan, request.signal).catch(
            () => ({
              sources: [],
              providerErrors: ["search_fallback"],
            }),
          );
          const early = await Promise.race([
            searchPromise,
            new Promise<undefined>((resolve) =>
              setTimeout(() => resolve(undefined), headstartMs(plan.task, plan.synthesisTier)),
            ),
          ]);
          const initialSources = early?.sources ?? [];
          const sourceContext = initialSources
            .map(
              (source, index) => `[${index + 1}] ${source.title}\n${source.url}\n${source.snippet}`,
            )
            .join("\n\n");
          const system = `${NAAT_SYSTEM_PROMPT}\nEres NAAT en una conversación. Da una respuesta directa, en 1 a 3 párrafos breves. Usa markdown y citas [1] solo si hay fuentes. Si no hay fuentes, di que la respuesta no está verificada. No menciones un juez ni Lovable.\nFuentes recuperadas:\n${sourceContext || "Ninguna disponible todavía."}`;
          const stream = createUIMessageStream<ResearchMessage>({
            originalMessages: messages as ResearchMessage[],
            execute: async ({ writer }) => {
              let ttftMs = 0;
              const draftsPromise =
                plan.perspectiveCount > 0
                  ? collectPerspectives(
                      researchQuestion,
                      plan.language,
                      initialSources,
                      request.signal,
                      plan,
                    )
                  : Promise.resolve([]);
              writer.write({
                type: "start",
                messageMetadata: { sources: initialSources, perspectives: [] },
              });
              writer.write({ type: "start-step" });
              writer.write({ type: "text-start", id: "answer" });
              await streamWithFallback({
                tier: plan.synthesisTier,
                signal: request.signal,
                maxTokens: plan.synthesisTier === "fast" ? 900 : 1400,
                messages: [{ role: "system", content: system }, ...conversationTurns(messages)],
                onDelta: (delta) => {
                  if (!ttftMs) ttftMs = Date.now() - askedAt;
                  writer.write({ type: "text-delta", id: "answer", delta });
                },
              });
              const [sourcesResult, drafts] = await Promise.all([
                searchPromise.catch(() => ({ sources: initialSources, providerErrors: [] })),
                draftsPromise.catch(() => []),
              ]);
              const metadata = {
                sources: sourcesResult.sources.length ? sourcesResult.sources : initialSources,
                perspectives: drafts.map(({ text: _text, ...perspective }) => perspective),
              };
              writer.write({ type: "message-metadata", messageMetadata: metadata });
              writer.write({ type: "text-end", id: "answer" });
              writer.write({ type: "finish-step" });
              writer.write({ type: "finish", finishReason: "stop", messageMetadata: metadata });
              writer.setOutcome({ status: "completed" });
              logNaatTiming({
                task: "chat",
                cached: false,
                ttftMs,
                searchMs: 0,
                synthesisMs: Date.now() - askedAt,
                totalMs: Date.now() - askedAt,
              });
            },
            onError: () => PROVIDERS_BUSY_MESSAGE,
            onEnd: async ({ responseMessage, isAborted }) => {
              if (
                isAborted &&
                !responseMessage.parts.some((part) => part.type === "text" && part.text)
              )
                return;
              const response = await client.from("conversation_messages").insert({
                conversation_id: threadId,
                user_id: userId,
                message: responseMessage as unknown as Json,
              });
              if (response.error) throw new Error("No se pudo guardar la respuesta.");
              const bump = await client
                .from("conversations")
                .update({ updated_at: new Date().toISOString() })
                .eq("id", threadId)
                .eq("user_id", userId);
              if (bump.error) throw new Error("No se pudo actualizar la conversación.");
            },
          });
          return createUIMessageStreamResponse({ stream });
        } catch (error) {
          if (request.signal.aborted) return new Response(null, { status: 499 });
          if (error instanceof NaatProviderError) {
            return new Response(error.message, {
              status: error.code === "no_providers" ? 503 : 502,
            });
          }
          console.error(
            "conversation_answer_failed",
            error instanceof Error ? error.name : "unknown",
          );
          return new Response("No se pudo completar la respuesta. Tu pregunta está guardada.", {
            status: 502,
          });
        }
      },
    },
  },
});
