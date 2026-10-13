import { createFileRoute, Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAccount } from '@/components/naat/account-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { updateProfile } from '@/lib/account.functions';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/_authenticated/account')({ head: () => pageHead('Mi cuenta', 'Tu perfil y acceso privado en NAAT.', true), component: AccountPage });
function AccountPage() {
  const account = useAccount(); const saveProfile = useServerFn(updateProfile); const queryClient = useQueryClient();
  const [name, setName] = useState<string | null>(null); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  async function save(event: React.FormEvent) { event.preventDefault(); setBusy(true); try { await saveProfile({ data: { displayName: name ?? account.displayName } }); await queryClient.invalidateQueries({ queryKey: ['account'] }); setMessage('Perfil guardado.'); } catch { setMessage('No se pudo guardar el perfil.'); } finally { setBusy(false); } }
  return <div className="mx-auto max-w-lg px-6 py-16"><h1 className="text-3xl font-bold">Mi cuenta</h1><form onSubmit={save} className="mt-8 space-y-4"><label className="block text-sm">Nombre<Input className="mt-2 h-11" value={name ?? account.displayName} onChange={e => setName(e.target.value)} maxLength={100} required /></label><Button type="submit" disabled={busy}>Guardar perfil</Button></form><p role="status" className="mt-4 text-sm">{message}</p><div className="mt-8 flex flex-wrap gap-3">{account.isAdmin ? <Button asChild><Link to="/admin/analytics">Analítica privada</Link></Button> : <p className="w-full text-sm text-muted-foreground">Tu cuenta no tiene permisos de administrador.</p>}<Button variant="outline" onClick={account.signOut}>Cerrar sesión</Button></div></div>;
}