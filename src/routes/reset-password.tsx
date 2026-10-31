import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/reset-password')({ staticData: { sitemap: false }, head: () => pageHead('Restablecer contraseña', 'Establece una nueva contraseña para tu cuenta NAAT.', true), component: ResetPassword });
function ResetPassword() {
  const [recovery, setRecovery] = useState(false); const [password, setPassword] = useState(''); const [confirmation, setConfirmation] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => {
    const isRecovery = new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery';
    if (isRecovery) window.sessionStorage.setItem('naat.password-recovery', '1');
    setRecovery(isRecovery || window.sessionStorage.getItem('naat.password-recovery') === '1');
  }, []);
  async function save(event: React.FormEvent) {
    event.preventDefault(); if (!recovery || password.length < 8 || password !== confirmation) { setMessage('Las contraseñas deben coincidir y tener al menos 8 caracteres.'); return; }
    setBusy(true);
    try { const { error } = await supabase.auth.updateUser({ password }); if (error) throw error; window.sessionStorage.removeItem('naat.password-recovery'); setRecovery(false); setMessage('Contraseña actualizada.'); }
    catch { setMessage('No se pudo cambiar la contraseña. Solicita un nuevo enlace.'); }
    finally { setBusy(false); }
  }
  return <div className="account-surface journey-page mx-auto max-w-lg px-5 py-16"><p className="page-eyebrow">NAAT / SEGURIDAD</p><div className="account-form"><h1 className="text-2xl font-bold">Restablecer contraseña</h1>{recovery ? <form onSubmit={save} className="mt-8 space-y-4"><label className="block text-sm">Nueva contraseña<Input type="password" autoComplete="new-password" required minLength={8} maxLength={128} className="mt-2 h-11" value={password} onChange={e => setPassword(e.target.value)} /></label><label className="block text-sm">Confirmar contraseña<Input type="password" autoComplete="new-password" required minLength={8} maxLength={128} className="mt-2 h-11" value={confirmation} onChange={e => setConfirmation(e.target.value)} /></label><Button type="submit" disabled={busy}>Guardar</Button></form> : <p className="mt-6 text-muted-foreground">Abre el enlace de recuperación que recibiste por correo.</p>}<p role="status" className="mt-4 text-sm">{message}</p><Button asChild variant="link"><Link to="/auth">Volver al acceso</Link></Button></div></div>;
}