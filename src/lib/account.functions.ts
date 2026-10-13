import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const getAccount = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profile, role] = await Promise.all([
      context.supabase.from('profiles').select('display_name').eq('id', context.userId).maybeSingle(),
      context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' }),
    ]);
    if (profile.error || role.error) throw new Error('Unable to read account');
    return { displayName: profile.data?.display_name ?? '', isAdmin: role.data === true };
  });

export const updateProfile = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ displayName: z.string().trim().min(1).max(100) }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from('profiles').upsert({ id: context.userId, display_name: data.displayName });
    if (error) throw new Error('Unable to save profile');
    return { ok: true };
  });