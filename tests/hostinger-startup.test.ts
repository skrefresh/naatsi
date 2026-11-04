import { describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';

function runNode(script: string) {
  return spawnSync('node', ['--input-type=module', '-e', script], {
    cwd: process.cwd(), encoding: 'utf8',
  });
}

describe('Hostinger Node input bootstrap', () => {
  test('EEXIST reproduces when node:process initializes an unusable stdin', () => {
    const result = runNode(`
      Object.defineProperty(process, 'stdin', { configurable: true, get() {
        throw Object.assign(new Error('open EEXIST'), { code: 'EEXIST' });
      }});
      await import('node:process');
    `);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('open EEXIST');
  });

  test('bootstrap allows the same node:process import after EEXIST', () => {
    const result = runNode(`
      Object.defineProperty(process, 'stdin', { configurable: true, get() {
        throw Object.assign(new Error('open EEXIST'), { code: 'EEXIST' });
      }});
      const { default: bootstrap } = await import('./deployment/prepare-stdin.cjs');
      if (!bootstrap.prepareStdin()) throw new Error('Expected fallback');
      const { stdin } = await import('node:process');
      let count = 0;
      for await (const chunk of stdin) count += chunk.length;
      if (count !== 0) throw new Error('Expected empty input');
    `);
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });

  test('keeps healthy stdin and surfaces unrelated errors', () => {
    const result = runNode(`
      const { default: bootstrap } = await import('./deployment/prepare-stdin.cjs');
      const original = process.stdin;
      if (bootstrap.prepareStdin() || process.stdin !== original) throw new Error('Changed healthy stdin');
      const target = { get stdin() { throw Object.assign(new Error('denied'), { code: 'EACCES' }); } };
      try { bootstrap.prepareStdin(target); } catch (error) {
        if (error.code === 'EACCES') process.exit(0);
        throw error;
      }
      throw new Error('Masked unrelated error');
    `);
    expect(result.status).toBe(0);
  });
});