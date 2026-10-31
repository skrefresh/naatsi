import { createFileRoute, Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQuery } from '@tanstack/react-query';
import { ConversationSidebar } from '@/components/naat/conversation-sidebar';
import { ConversationChat } from '@/components/naat/conversation-chat';
import { Button } from '@/components/ui/button';
import { readConversation } from '@/lib/conversations.functions';
import type { ResearchMessage } from '@/lib/conversation-types';
import { pageHead } from '@/lib/page-head';
import { useI18n } from '@/lib/i18n';
import { ArrowLeft } from 'lucide-react';
export const Route = createFileRoute('/_authenticated/conversaciones_/$id')({ staticData: { sitemap: false }, validateSearch: (search: Record<string, unknown>) => ({ q: typeof search['q'] === 'string' ? search['q'].slice(0,500) : '' }), head: () => pageHead('Conversación privada', 'Tu conversación con NAAT y sus fuentes, guardada de forma privada.', true), component: ConversationPage });
function ConversationPage() {
  const { id } = Route.useParams(); const { q } = Route.useSearch(); const read = useServerFn(readConversation); const { locale } = useI18n();
  const query = useQuery({ queryKey: ['conversation', id], queryFn: () => read({ data: { id } }), retry: false });
  return <div className="workspace-grid"><ConversationSidebar activeId={id} /><div className="workspace-main"><div className="mx-auto flex max-w-3xl items-center gap-3 border-b border-border px-5 py-3 sm:px-8"><Button asChild variant="ghost" size="icon" aria-label={locale === 'es' ? 'Conversaciones' : 'Conversations'}><Link to="/conversaciones"><ArrowLeft /></Link></Button><h1 className="truncate text-sm font-medium">{query.data?.title ?? (locale === 'es' ? 'Conversación' : 'Conversation')}</h1></div>{query.data && <ConversationChat key={id} id={id} initialQuestion={q} initialMessages={query.data.messages as unknown as ResearchMessage[]} />}{query.isPending && <p role="status" className="p-8 text-sm text-muted-foreground">{locale === 'es' ? 'Cargando conversación…' : 'Loading conversation…'}</p>}{query.isError && <p role="alert" className="p-8 text-sm text-destructive">{query.error.message}</p>}</div></div>;
}