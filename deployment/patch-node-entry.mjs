// Post-build step for self-hosted Node builds (Hostinger etc.).
// Hosts may start .output/server/index.mjs directly, skipping start.mjs. That
// file's static imports initialize node:process before any code runs, so an
// unusable host stdin crashes with "open EEXIST". We move the Nitro entry aside
// and write a guard entry with no static imports that fixes stdin first.
import fs from 'node:fs';
import path from 'node:path';

const serverDir = path.resolve('.output/server');
const entry = path.join(serverDir, 'index.mjs');
const realEntry = path.join(serverDir, 'naat-server.mjs');
const MARKER = '// naat-startup-guard';

// Only Node presets: Lovable's own Cloudflare build must stay untouched.
let preset = '';
try {
  preset = JSON.parse(fs.readFileSync(path.resolve('.output/nitro.json'), 'utf8')).preset || '';
} catch {}
if (!fs.existsSync(entry) || !preset.startsWith('node')) {
  console.log(`[naat] Not a Node server build (${preset || 'unknown'}); skipping startup guard.`);
  process.exit(0);
}

const current = fs.readFileSync(entry, 'utf8');
if (current.startsWith(MARKER)) {
  console.log('[naat] Startup guard already present.');
  process.exit(0);
}

fs.renameSync(entry, realEntry);
fs.writeFileSync(
  entry,
  `${MARKER}
// No static imports here: they would initialize node:process before this check.
try {
  void process.stdin;
} catch (error) {
  if (!error || error.code !== 'EEXIST') throw error;
  const { Readable } = await import('node:stream');
  Object.defineProperty(process, 'stdin', {
    configurable: true,
    enumerable: true,
    value: Readable.from([]),
  });
  console.warn('Host input stream unavailable (EEXIST); using an empty input stream.');
}
try {
  await import('dotenv/config');
} catch {}
await import('./naat-server.mjs');
`,
);
console.log('[naat] Added startup guard to .output/server/index.mjs');
