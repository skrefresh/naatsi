import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { profileSchema, isOwnedAvatar } from './account-validation';

export const getAccount = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profile, role] = await Promise.all([
      context.supabase.from('profiles').select('display_name,bio,country,preferred_language,avatar_path').eq('id', context.userId).maybeSingle(),
      context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' }),
    ]);
    if (profile.error || role.error) throw new Error('Unable to read account');
    let avatarUrl = '';
    if (profile.data?.avatar_path) {
      const signed = await context.supabase.storage.from('account-avatars').createSignedUrl(profile.data.avatar_path, 3600);
      avatarUrl = signed.data?.signedUrl ?? '';
    }
    return { displayName: profile.data?.display_name ?? '', bio: profile.data?.bio ?? '', country: profile.data?.country ?? '', preferredLanguage: profile.data?.preferred_language === 'en' ? 'en' as const : 'es' as const, avatarPath: profile.data?.avatar_path ?? null, avatarUrl, isAdmin: role.data === true };
  });

export const updateProfile = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => profileSchema.parse(input))
  .handler(async ({ data, context }) => {
    if (data.avatarPath && !isOwnedAvatar(data.avatarPath, context.userId)) throw new Error('Invalid avatar');
    const { error } = await context.supabase.from('profiles').upsert({ id: context.userId, display_name: data.displayName, bio: data.bio, country: data.country, preferred_language: data.preferredLanguage, ...(data.avatarPath !== undefined ? { avatar_path: data.avatarPath } : {}) });
    if (error) throw new Error('Unable to save profile');
    return { ok: true };
  });