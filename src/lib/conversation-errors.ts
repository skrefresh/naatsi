// Never display raw service errors: they can contain private configuration.
export function conversationErrorMessage(error: unknown, spanish = true): string {
  const message = error instanceof Error ? error.message : '';
  if (message.startsWith('Unauthorized:')) return spanish
    ? 'No se pudo verificar tu sesión. Cierra sesión y vuelve a iniciar sesión. Código: CHAT_AUTH.'
    : 'Your session could not be verified. Sign out and sign in again. Code: CHAT_AUTH.';
  if (message.startsWith('Missing Supabase environment variable')) return spanish
    ? 'Faltan ajustes de cuentas en el servidor de Hostinger. Código: CHAT_CONFIG.'
    : 'Hostinger is missing account server settings. Code: CHAT_CONFIG.';
  if (message.startsWith('CHAT_SAVE:')) return spanish
    ? 'No se pudo guardar la conversación. Código: CHAT_SAVE.'
    : 'The conversation could not be saved. Code: CHAT_SAVE.';
  return spanish
    ? 'No se pudo conectar con tus conversaciones. Inténtalo de nuevo. Código: CHAT_REQUEST.'
    : 'Could not connect to your conversations. Try again. Code: CHAT_REQUEST.';
}