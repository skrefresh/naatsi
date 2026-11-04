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
describe('Hostinger direct entry guard', () => {
  const { mkdtempSync, mkdirSync, writeFileSync, readFileSync } = require('node:fs');
  const { join, resolve } = require('node:path');
  const { tmpdir } = require('node:os');
  const patcher = resolve('deployment/patch-node-entry.mjs');

  function fakeBuild(preset: string) {
    const dir = mkdtempSync(join(tmpdir(), 'naat-entry-'));
    mkdirSync(join(dir, '.output/server'), { recursive: true });
    writeFileSync(join(dir, '.output/nitro.json'), JSON.stringify({ preset }));
    writeFileSync(join(dir, '.output/server/index.mjs'),
      `import { stdin } from 'node:process';\nlet n = 0; for await (const c of stdin) n += c.length;\nconsole.log('started', n);\n`);
    return dir;
  }

  test('server entry started directly survives EEXIST after patching', () => {
    const dir = fakeBuild('node-server');
    expect(spawnSync('node', [patcher], { cwd: dir }).status).toBe(0);
    const result = spawnSync('node', ['-e', `
      Object.defineProperty(process, 'stdin', { configurable: true, get() {
        throw Object.assign(new Error('open EEXIST'), { code: 'EEXIST' });
      }});
      import(${JSON.stringify(join(dir, '.output/server/index.mjs'))});
    `], { cwd: dir, encoding: 'utf8' });
    expect(result.stdout).toContain('started 0');
    expect(result.status).toBe(0);
  });

  test('leaves non-Node (Cloudflare) builds untouched', () => {
    const dir = fakeBuild('cloudflare-module');
    const before = readFileSync(join(dir, '.output/server/index.mjs'), 'utf8');
    expect(spawnSync('node', [patcher], { cwd: dir }).status).toBe(0);
    expect(readFileSync(join(dir, '.output/server/index.mjs'), 'utf8')).toBe(before);
  });
});
