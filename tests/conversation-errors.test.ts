import { describe, expect, test } from 'bun:test';
import { conversationErrorMessage } from '../src/lib/conversation-errors';

describe('safe conversation diagnostics', () => {
  test('distinguishes an unverified session from a save failure', () => {
    expect(conversationErrorMessage(new Error('Unauthorized: Invalid token'))).toContain('CHAT_AUTH');
    expect(conversationErrorMessage(new Error('CHAT_SAVE: failed'))).toContain('CHAT_SAVE');
  });
  test('identifies missing runtime settings without revealing their values', () => {
    const result = conversationErrorMessage(new Error('Missing Supabase environment variable(s): private-value'));
    expect(result).toContain('CHAT_CONFIG');
    expect(result).not.toContain('private-value');
  });
  test('never displays unknown raw service errors', () => {
    const result = conversationErrorMessage(new Error('secret-value'));
    expect(result).toContain('CHAT_REQUEST');
    expect(result).not.toContain('secret-value');
  });
});