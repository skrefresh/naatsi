import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useRouter } from '@tanstack/react-router';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { getAccount } from '@/lib/account.functions';

const AccountContext = createContext<{ user: User | null; ready: boolean; isAdmin: boolean; displayName: string; bio: string; country: string; preferredLanguage: 'es' | 'en'; avatarPath: string | null; avatarUrl: string; signOut: () => Promise<void> }>({ user: null, ready: false, isAdmin: false, displayName: '', bio: '', country: '', preferredLanguage: 'es', avatarPath: null, avatarUrl: '', signOut: async () => {} });
export const useAccount = () => useContext(AccountContext);
export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const readAccount = useServerFn(getAccount);
  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') window.sessionStorage.setItem('naat.password-recovery', '1');
      if (event === 'SIGNED_OUT') window.sessionStorage.removeItem('naat.password-recovery');
      setUser(session?.user ?? null);
      setReady(true);
      if (['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) {
        if (event === 'SIGNED_OUT') queryClient.clear();
        void router.invalidate();
        if (event !== 'SIGNED_OUT') void queryClient.invalidateQueries();
      }
    });
    void supabase.auth.getUser().then(({ data }) => { if (active) { setUser(data.user); setReady(true); } });
    return () => { active = false; subscription.unsubscribe(); };
  }, [queryClient, router]);
  const account = useQuery({ queryKey: ['account', user?.id], enabled: !!user, queryFn: () => readAccount(), retry: false });
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    await router.navigate({ to: '/auth', replace: true });
  }
  return <AccountContext.Provider value={{ user, ready, isAdmin: account.data?.isAdmin ?? false, displayName: account.data?.displayName ?? '', bio: account.data?.bio ?? '', country: account.data?.country ?? '', preferredLanguage: account.data?.preferredLanguage ?? 'es', avatarPath: account.data?.avatarPath ?? null, avatarUrl: account.data?.avatarUrl ?? '', signOut }}>{children}</AccountContext.Provider>;
}