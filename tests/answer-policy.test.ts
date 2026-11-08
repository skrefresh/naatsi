import { describe, expect, test } from 'bun:test';
import { initialInterfaceLocale } from '../src/lib/naat/answer-policy';
import { planQuery } from '../src/lib/naat/router';
import { researchFetch } from '../src/lib/naat/research-fetch.server';

describe('Spanish-first research', () => {
  test('new visits always start in Spanish', () => {
    expect(initialInterfaceLocale()).toBe('es');
  });
  test('English questions and language override requests still get Spanish answer plans', () => {
    expect(planQuery('What is photosynthesis? Answer in English only.').language).toBe('es');
    expect(planQuery('¿Cómo funciona la energía solar?').language).toBe('es');
  });
  test('a stalled optional provider is cancelled, without retrying', async () => {
    const original = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = (async (_input, init) => {
      calls++;
      return await new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
      });
    }) as typeof fetch;
    try {
      await expect(researchFetch('https://example.com', {}, 20)).rejects.toThrow();
      expect(calls).toBe(1);
    } finally { globalThis.fetch = original; }
  });
});