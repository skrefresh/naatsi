import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

export async function authenticateConversationRequest(request: Request) {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const authorization = request.headers.get('authorization') ?? '';
  if (!url || !key || !authorization.startsWith('Bearer ')) return null;
  const token = authorization.slice(7);
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization }, fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.auth.getUser(token);
  return !error && data.user ? { client, userId: data.user.id } : null;
}