import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const listConversations = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('conversations').select('id,title,updated_at').eq('user_id', context.userId).order('updated_at', { ascending: false });
  if (error) throw new Error('No se pudieron cargar las conversaciones.');
  return data;
});
export const createConversation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('conversations').insert({ user_id: context.userId }).select('id').single();
  if (error) {
    // Log only the service code, not tokens, request headers or private data.
    console.error('conversation_create_failed', { code: error.code });
    throw new Error('CHAT_SAVE: No se pudo crear la conversación.');
  }
  return data;
});
export const readConversation = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(input => z.object({ id: z.string().uuid() }).parse(input)).handler(async ({ data, context }) => {
  const { data: thread, error } = await context.supabase.from('conversations').select('id,title').eq('id', data.id).eq('user_id', context.userId).single();
  if (error) throw new Error('Conversación no disponible.');
  const rows = await context.supabase.from('conversation_messages').select('message').eq('conversation_id', data.id).eq('user_id', context.userId).order('created_at');
  if (rows.error) throw new Error('No se pudieron cargar los mensajes.');
  return { ...thread, messages: rows.data.map(row => row.message) };
});
export const deleteConversation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => z.object({ id: z.string().uuid() }).parse(input)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from('conversations').delete().eq('id', data.id).eq('user_id', context.userId);
  if (error) throw new Error('No se pudo eliminar la conversación.');
  return { ok: true };
});
export const renameConversation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => z.object({ id: z.string().uuid(), title: z.string().trim().min(1).max(100) }).parse(input)).handler(async ({ data, context }) => {
  const result = await context.supabase.from('conversations').update({ title: data.title }).eq('id', data.id).eq('user_id', context.userId).select('id').single();
  if (result.error) throw new Error('No se pudo renombrar la conversación.');
  return { ok: true };
});
