import { ClientOnly, createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Globe2, Scale, BookOpen, Lightbulb, ArrowRight } from "lucide-react";
import { lazy, Suspense, useState } from "react";
const LiveGlobe = lazy(() => import("@/components/naat/live-globe"));
import valley from "@/assets/naat-valley-hero.jpg";
import { NaatFullLockup } from "@/components/naat/logo";
import { ProviderTiles } from "@/components/naat/provider-logos";
import { SearchBox } from "@/components/naat/search-box";
import { SubscribeBox } from "@/components/naat/subscribe-box";
import { ConversationSidebar } from "@/components/naat/conversation-sidebar";
import { useAccount } from "@/components/naat/account-provider";
import { useServerFn } from "@tanstack/react-start";
import { createConversation } from "@/lib/conversations.functions";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Naat.si — Una pregunta. Todas las inteligencias. Una respuesta." },
      {
        name: "description",
        content:
          "Haz una pregunta y Naat.si busca primero en fuentes de México y Latinoamérica, compara varias inteligencias artificiales y te da una respuesta de consenso con fuentes.",
      },
      { property: "og:title", content: "Naat.si — Una pregunta. Todas las inteligencias. Una respuesta." },
      {
        property: "og:description",
        content:
          "Haz una pregunta y Naat.si busca primero en fuentes de México y Latinoamérica, compara varias inteligencias artificiales y te da una respuesta de consenso con fuentes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const es = locale === 'es';
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const account = useAccount();
  const create = useServerFn(createConversation);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function newChat() {
    if (!account.user) { navigate({ to: '/auth' }); return; }
    setBusy(true);
    try { const thread = await create(); await navigate({ to: '/conversaciones/$id', params: { id: thread.id } }); } catch { setError(es ? 'No se pudo crear la conversación.' : 'Unable to create conversation.'); } finally { setBusy(false); }
  }

  async function ask(value: string) {
    if (!account.user) { navigate({ to: '/buscar', search: { q: value, context: '' } }); return; }
    setBusy(true); setError('');
    try { const thread = await create(); await navigate({ to: '/conversaciones/$id', params: { id: thread.id }, search: { q: value } }); } catch { setError(es ? 'No se pudo crear la conversación.' : 'Unable to create conversation.'); } finally { setBusy(false); }
  }

  return (
    <div className="workspace-grid"><ConversationSidebar /><div className="workspace-main">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4 sm:px-8"><span className="text-sm font-medium">{es ? 'NAAT · Inteligencia compartida' : 'NAAT · Shared intelligence'}</span><Button variant="ghost" size="sm" asChild><Link to={account.user ? '/conversaciones' : '/auth'}>{es ? 'Mis conversaciones' : 'My conversations'}<ArrowUpRight /></Link></Button></div>
      <section className="workspace-welcome text-center">
        <div className="workspace-globe"><ClientOnly><Suspense fallback={null}><LiveGlobe es={es} /></Suspense></ClientOnly></div>
        <h1><span className="sr-only">Naat.si</span><NaatFullLockup className="mx-auto max-w-40" /></h1>
        <h2 className="workspace-title mt-7">{es ? '¿Qué quieres entender hoy?' : 'What would you like to understand today?'}</h2>
        <p className="mt-3 text-sm text-muted-foreground">{es ? 'Distintas inteligencias. Una respuesta con fuentes.' : 'Different intelligences. One answer with sources.'}</p>
        <div className="mt-8 text-left"><SearchBox value={question} onChange={setQuestion} onSubmit={ask} busy={busy} autoFocus /></div>
        <p className="mt-3 text-[11px] text-muted-foreground">{es ? 'México y Latinoamérica primero. Comprueba las fuentes importantes.' : 'Mexico and Latin America first. Check important sources.'}</p>
        {error && <p role="alert" className="mt-3 text-destructive">{error}</p>}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{[
          { icon: Globe2, label: es ? 'Explorar' : 'Explore', question: es ? '¿Cómo funciona la energía solar?' : 'How does solar energy work?' },
          { icon: Scale, label: es ? 'Comparar' : 'Compare', question: es ? 'Compara energía solar y eólica en México' : 'Compare solar and wind power in Mexico' },
          { icon: BookOpen, label: es ? 'Investigar' : 'Research', question: es ? '¿Qué es la inflación en México?' : 'What is inflation in Mexico?' },
          { icon: Lightbulb, label: es ? 'Aprender' : 'Learn', question: es ? 'Explica la inteligencia artificial con ejemplos' : 'Explain artificial intelligence with examples' },
        ].map(({ icon: Icon, label, question: prompt }) => <Button key={label} variant="outline" className="workspace-suggestion" onClick={() => setQuestion(prompt)}><Icon className="mb-1 h-4 w-4 text-brand" /><span>{label}</span><span className="text-[11px] text-muted-foreground">{prompt}</span></Button>)}</div>
        <div className="mt-10 border-t border-border pt-6"><ProviderTiles moreLabel={t('home.more')} /><p className="mt-3 text-[11px] text-muted-foreground">{es ? 'Disponibilidad según respuesta' : 'Availability per answer'}</p></div>
        <div className="mt-6 flex justify-center gap-6 text-xs text-muted-foreground"><Button asChild variant="link" size="sm" className="text-muted-foreground"><Link to="/como-funciona">{t('nav.how')}<ArrowRight /></Link></Button><Button asChild variant="link" size="sm" className="text-muted-foreground"><Link to="/sobre">{t('nav.about')}</Link></Button></div>
      </section>
      <section className="relative border-t border-border bg-muted/50 px-5 py-10"><img src={valley} alt="" className="absolute inset-0 h-full w-full object-cover opacity-5" aria-hidden="true" /><div className="relative mx-auto max-w-2xl"><SubscribeBox /></div></section>
    </div></div>
  );
}
