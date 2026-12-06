import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useMemo, useState, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation';
import { Shimmer } from '@/components/ai-elements/shimmer';
import { SearchBox } from './search-box';
import { NaatLogo } from './logo';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import type { ResearchMessage } from '@/lib/conversation-types';
import { ExternalLink, Copy, Check } from 'lucide-react';

export function ConversationChat({ id, initialMessages, initialQuestion = '' }: { id: string; initialMessages: ResearchMessage[]; initialQuestion?: string }) {
  const { locale } = useI18n(); const es = locale === 'es'; const queryClient = useQueryClient();
  const [draft, setDraft] = useState(''); const [copied, setCopied] = useState('');
  const transport = useMemo(() => new DefaultChatTransport({ api: '/api/public/chat', body: { conversationId: id }, headers: async () => {
    const { data } = await supabase.auth.getSession();
    return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
  } }), [id]);
  const { messages, sendMessage, status, error, stop } = useChat<ResearchMessage>({ id, messages: initialMessages, transport, onFinish: () => { void queryClient.invalidateQueries({ queryKey: ['conversations'] }); } });
  const busy = status === 'submitted' || status === 'streaming';
  const started = useRef(false);
  useEffect(() => { if (started.current) return; started.current = true; if (initialQuestion.trim().length >= 3 && initialMessages.length === 0) void sendMessage({ text: initialQuestion }); }, [initialQuestion, initialMessages.length, sendMessage]);
  useEffect(() => { if (!busy) void queryClient.invalidateQueries({ queryKey: ['conversation', id] }); }, [busy, id, queryClient]);
  async function copy(message: ResearchMessage) { try { await navigator.clipboard.writeText(message.parts.filter(p => p.type === 'text').map(p => p.text).join('\n')); setCopied(message.id); window.setTimeout(() => setCopied(''), 1800); } catch { setCopied(''); } }
  return <div className="mesa-chat mx-auto max-w-3xl px-5 sm:px-8">
    <Conversation className="chat-transcript"><ConversationContent className="gap-10 px-0 py-8">
      {messages.length === 0 && <div className="py-20 text-center"><NaatLogo className="mx-auto" /><h1 className="mt-8 text-2xl font-medium">{es ? '¿Qué quieres explorar?' : 'What would you like to explore?'}</h1></div>}
      {messages.map(message => <Message key={message.id} from={message.role} className={message.role === 'assistant' ? 'max-w-full' : ''}><MessageContent className={message.role === 'assistant' ? 'w-full text-[15px] leading-7' : 'bg-secondary text-secondary-foreground text-[15px]'}>
        {message.role === 'assistant' && <NaatLogo size="sm" className="mb-3 w-20" />}
        {message.parts.map((part,i) => part.type === 'text' ? <MessageResponse key={i} isAnimating={busy && message.id === messages.at(-1)?.id}>{part.text}</MessageResponse> : null)}
        {message.role === 'assistant' && message.metadata?.sources && <div className="mt-4 flex flex-wrap gap-2">{message.metadata.sources.map((source,i) => <Button key={source.id} variant="outline" size="sm" asChild className="max-w-full text-xs"><a href={source.url} target="_blank" rel="noopener noreferrer"><span className="truncate">{i+1}. {source.domain}</span><ExternalLink className="h-3 w-3" /></a></Button>)}</div>}
        {message.role === 'assistant' && <div className="mt-2"><Button variant="ghost" size="icon" title={es ? 'Copiar respuesta' : 'Copy answer'} aria-label={es ? 'Copiar respuesta' : 'Copy answer'} onClick={() => copy(message)}>{copied === message.id ? <Check /> : <Copy />}</Button></div>}
      </MessageContent></Message>)}
      {status === 'submitted' && <div role="status" className="text-sm text-muted-foreground"><Shimmer>{es ? 'Consultando fuentes y comparando perspectivas…' : 'Checking sources and comparing perspectives…'}</Shimmer></div>}
    </ConversationContent><ConversationScrollButton /></Conversation>
    {error && <p role="alert" className="py-3 text-sm text-destructive">{error.message}</p>}
    <div className="chat-composer-dock" data-chat-status={status}><SearchBox value={draft} onChange={setDraft} autoFocus busy={busy} onStop={() => stop()} onSubmit={question => { setDraft(''); void sendMessage({ text: question }); }} /><p className="mt-3 text-center text-[11px] text-muted-foreground">{es ? 'NAAT puede cometer errores. Comprueba las fuentes importantes.' : 'NAAT can make mistakes. Check important sources.'}</p></div>
  </div>;
}