import { Link, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { MessageSquare, Plus, Trash2, ArrowUpRight, BookOpen, ShieldCheck, Pencil, Search, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useAccount } from './account-provider';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { listConversations, createConversation, deleteConversation, renameConversation } from '@/lib/conversations.functions';

export function ConversationSidebar({ activeId }: { activeId?: string }) {
  const account = useAccount(); const { locale } = useI18n(); const es = locale === 'es';
  const navigate = useNavigate(); const client = useQueryClient();
  const list = useServerFn(listConversations); const create = useServerFn(createConversation); const remove = useServerFn(deleteConversation);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState(''); const rename = useServerFn(renameConversation);
  async function renameThread(id: string, title: string) { const value = window.prompt(es ? 'Nombre de la conversación' : 'Conversation name', title); if (!value?.trim()) return; try { await rename({ data: { id, title: value.trim().slice(0,100) } }); await Promise.all([client.invalidateQueries({ queryKey: ['conversations'] }), client.invalidateQueries({ queryKey: ['conversation', id] })]); } catch { setError(es ? 'No se pudo renombrar.' : 'Unable to rename.'); } }
  const threads = useQuery({ queryKey: ['conversations', account.user?.id], enabled: !!account.user, queryFn: () => list(), retry: false });
  async function start() {
    setBusy(true); setError('');
    try { const thread = await create(); await client.invalidateQueries({ queryKey: ['conversations'] }); await navigate({ to: '/conversaciones/$id', params: { id: thread.id }, search: { q: '' } }); }
    catch { setError(es ? 'No se pudo crear la conversación.' : 'Unable to create conversation.'); } finally { setBusy(false); }
  }
  async function deleteThread(id: string) {
    if (!window.confirm(es ? '¿Eliminar esta conversación?' : 'Delete this conversation?')) return;
    try { await remove({ data: { id } }); await client.invalidateQueries({ queryKey: ['conversations'] }); if (activeId === id) await navigate({ to: '/conversaciones' }); }
    catch { setError(es ? 'No se pudo eliminar.' : 'Unable to delete.'); }
  }
  return <aside className="workspace-sidebar flex flex-col gap-6">
    {account.user ? <Button variant="outline" onClick={start} disabled={busy} className="justify-start bg-background"><Plus />{es ? 'Nueva conversación' : 'New conversation'}</Button> : <Button variant="outline" asChild className="justify-start bg-background"><Link to="/"><Plus />{es ? 'Nueva pregunta' : 'New question'}</Link></Button>}
    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><MessageSquare className="h-3.5 w-3.5" />{es ? 'Conversaciones' : 'Conversations'}</div>
    {account.user && <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" aria-label={es ? 'Buscar conversaciones' : 'Search conversations'} placeholder={es ? 'Buscar conversaciones' : 'Search conversations'} value={filter} onChange={e => setFilter(e.target.value)} /></div>}
    <div className="min-h-40 flex-1 space-y-1">
      {threads.data?.filter(thread => thread.title.toLocaleLowerCase().includes(filter.toLocaleLowerCase())).map(thread => <div key={thread.id} className="group flex min-w-0 items-center rounded-md hover:bg-secondary"><Button asChild variant="ghost" className={`min-w-0 flex-1 justify-start px-3 ${activeId === thread.id ? 'bg-secondary' : ''}`}><Link to="/conversaciones/$id" params={{ id: thread.id }} search={{ q: '' }}><span className="truncate">{thread.title}</span></Link></Button><Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" aria-label={es ? 'Renombrar conversación' : 'Rename conversation'} title={es ? 'Renombrar conversación' : 'Rename conversation'} onClick={() => renameThread(thread.id, thread.title)}><Pencil className="h-3.5 w-3.5" /></Button><Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" aria-label={es ? 'Eliminar conversación' : 'Delete conversation'} title={es ? 'Eliminar conversación' : 'Delete conversation'} onClick={() => deleteThread(thread.id)}><Trash2 className="h-3.5 w-3.5" /></Button></div>)}
      {!account.user && <div className="px-3 text-sm leading-relaxed text-muted-foreground"><Button variant="link" asChild className="px-0"><Link to="/auth">{es ? 'Inicia sesión' : 'Sign in'}<ArrowUpRight /></Link></Button><p>{es ? 'Tus conversaciones, en un solo lugar.' : 'Your conversations, in one place.'}</p></div>}
      {account.user && threads.data?.length === 0 && <p className="px-3 text-xs text-muted-foreground">{es ? 'Aún no hay conversaciones.' : 'No conversations yet.'}</p>}
      {(error || threads.isError) && <p role="alert" className="px-3 text-xs text-destructive">{error || (es ? 'No se pudieron cargar las conversaciones.' : 'Unable to load conversations.')}</p>}
    </div>
    <div className="space-y-2 border-t border-border pt-4">{account.user && <Button variant="ghost" asChild className="w-full justify-start"><Link to="/account"><UserRound />{es ? 'Mi cuenta' : 'My account'}</Link></Button>}<Button variant="ghost" asChild className="w-full justify-start"><Link to="/como-funciona"><BookOpen />{es ? 'Cómo funciona' : 'How it works'}</Link></Button>{account.isAdmin && <Button variant="ghost" asChild className="w-full justify-start"><Link to="/admin/analytics"><ShieldCheck />{es ? 'Analítica' : 'Analytics'}</Link></Button>}<p className="px-3 text-[11px] text-muted-foreground">NAAT.SI · {es ? 'Inteligencia compartida' : 'Shared intelligence'}</p></div>
  </aside>;
}