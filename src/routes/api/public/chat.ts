import { createFileRoute } from '@tanstack/react-router';
import { createOpenAI } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, type UIMessage } from 'ai';
import { z } from 'zod';
import { authenticateConversationRequest } from '@/lib/conversation-auth.server';
import { prepareNaatResearch } from '@/lib/naat/pipeline.server';
import { SYNTHESIS_MODEL } from '@/lib/naat/ai-answer.server';
import { SPANISH_ANSWER_INSTRUCTION } from '@/lib/naat/answer-policy';
import type { Json } from '@/integrations/supabase/types';
import type { ResearchMessage } from '@/lib/conversation-types';

export const Route = createFileRoute('/api/public/chat')({ staticData: { sitemap: false }, server: { handlers: { POST: async ({ request }) => {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 });
  const auth = await authenticateConversationRequest(request);
  if (!auth) return new Response('Inicia sesión para guardar tus conversaciones.', { status: 401 });
  const input = z.object({ conversationId: z.string().uuid(), messages: z.array(z.object({ id: z.string().min(1), role: z.enum(['user','assistant','system']), parts: z.array(z.object({ type: z.string(), text: z.string().optional() }).passthrough()) })).min(1) }).safeParse(await request.json().catch(() => null));
  if (!input.success) return new Response('Solicitud no válida.', { status: 400 });
  const last = input.data.messages.at(-1);
  const question = last?.parts.filter(p => p.type === 'text').map(p => p.text ?? '').join('\n').trim() ?? '';
  if (!last || last.role !== 'user' || question.length < 3 || question.length > 500) return new Response('La pregunta debe tener entre 3 y 500 caracteres.', { status: 400 });
  const { client, userId } = auth;
  const thread = await client.from('conversations').select('id').eq('id', input.data.conversationId).eq('user_id', userId).maybeSingle();
  if (!thread.data || thread.error) return new Response('Conversación no disponible.', { status: 404 });
  const threadId = thread.data.id;
  const stored = await client.from('conversation_messages').select('message').eq('conversation_id', threadId).eq('user_id', userId).order('created_at');
  if (stored.error) return new Response('No se pudieron cargar los mensajes.', { status: 500 });
  const messages: UIMessage[] = [...stored.data.map(r => r.message as unknown as UIMessage), { id: last.id, role: 'user', parts: [{ type: 'text', text: question }] }];
  const apiKey = process.env['OPENAI_API_KEY'];
  if (!apiKey) return new Response('OpenAI no está configurado.', { status: 503 });
  const saved = await client.from('conversation_messages').insert({ conversation_id: thread.data.id, user_id: userId, message: messages.at(-1) as unknown as Json });
  if (saved.error) return new Response('No se pudo guardar tu pregunta.', { status: 500 });
  const title = stored.data.length === 0 ? question.slice(0, 100) : undefined;
  const updated = await client.from('conversations').update({ ...(title ? { title } : {}), updated_at: new Date().toISOString() }).eq('id', thread.data.id).eq('user_id', userId);
  if (updated.error) return new Response('No se pudo actualizar la conversación.', { status: 500 });
  try {
    const previous = messages.slice(-7, -1).map(m => m.parts.filter(p => p.type === 'text').map(p => p.text).join(' ')).join('\n').slice(-6000);
    const research = await prepareNaatResearch(previous ? `Conversation context: ${previous}\nCurrent question: ${question}` : question, request.signal);
    const sourceContext = research.sources.map((s,i) => `[${i+1}] ${s.title}\n${s.url}\n${s.snippet}`).join('\n\n');
    const drafts = research.drafts.filter(d => d.status === 'ok').map(d => `${d.providerLabel}: ${d.text}`).join('\n\n');
    const result = streamText({
      model: createOpenAI({ apiKey }).responses(SYNTHESIS_MODEL),
      maxRetries: 0,
      abortSignal: request.signal,
      system: `${SPANISH_ANSWER_INSTRUCTION}\nYou are NAAT, a multi-AI research assistant. Prioritize Mexico, then Latin America. Synthesize the independently generated perspectives against sources: prefer supported majority claims, clearly note disagreement or missing evidence. Consensus is not proof. Never invent URLs, facts or citations. Give a direct concise answer, 1–3 short paragraphs and optional key points. Use markdown and bracket citations [1]. If no sources were supplied, explicitly state that the answer is unverified. Never mention a judge or Lovable.\nRetrieved sources:\n${sourceContext || 'None available.'}\nIndependent perspectives:\n${drafts || 'None available.'}`,
      messages: await convertToModelMessages(messages.slice(-20)),
      providerOptions: { openai: { store: false, reasoningEffort: 'low' } },
    });
    return result.toUIMessageStreamResponse<ResearchMessage>({
      originalMessages: messages as ResearchMessage[],
      sendReasoning: false,
      messageMetadata: ({ part }) => part.type === 'start' || part.type === 'finish' ? { sources: research.sources, perspectives: research.drafts.map(({ text: _text, ...p }) => p) } : undefined,
      onError: () => 'No se pudo completar la respuesta. Tu pregunta está guardada; inténtalo de nuevo.',
      onFinish: async ({ responseMessage, isAborted }) => {
        if (isAborted && !responseMessage.parts.some(p => p.type === 'text' && p.text)) return;
        const response = await client.from('conversation_messages').insert({ conversation_id: threadId, user_id: userId, message: responseMessage as unknown as Json });
        if (response.error) throw new Error('No se pudo guardar la respuesta.');
        const bump = await client.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', threadId).eq('user_id', userId);
        if (bump.error) throw new Error('No se pudo actualizar la conversación.');
      },
    });
  } catch (error) {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    console.error('conversation_answer_failed', error instanceof Error ? error.name : 'unknown');
    return new Response('No se pudo completar la respuesta. Tu pregunta está guardada.', { status: 502 });
  }
} } } });