// Build the published index.html from the plain PDF Studio HTML.
//   node tools/build.mjs path/to/plain.html
// Adds the installable-app (PWA) pieces, encrypts with StatiCrypt using the
// project's fixed settings (it asks for the password, or reads STATICRYPT_PASSWORD),
// and writes ./index.html.
// The plain HTML and the password must never be committed.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const src = process.argv[2];
if (!src) { console.error('usage: node tools/build.mjs plain.html'); process.exit(1); }
const part = n => readFileSync(join(here, n), 'utf8');

const insertBefore = (html, tag, text, last) => {
  const i = last ? html.lastIndexOf(tag) : html.indexOf(tag);
  if (i < 0) throw new Error(`${tag} not found`);
  return html.slice(0, i) + text + html.slice(i);
};

let plain = readFileSync(src, 'utf8');
// Take out pieces added by an earlier build, so the current ones are used.
plain = plain.replace(/<!-- pwa:app -->[\s\S]*?<!-- \/pwa:app -->\n?/, '')
             .replace(/<!-- pwa:app-launch -->[\s\S]*?<!-- \/pwa:app-body -->\n?/, '');
if (plain.includes('<!-- pwa:app')) throw new Error('Found older PWA pieces without end markers; remove them from the plain HTML first.');
plain = insertBefore(plain, '</head>', part('pwa-app-head.html'), false);
plain = insertBefore(plain, '</body>', part('pwa-app-body.html'), true);

const tmp = mkdtempSync(join(tmpdir(), 'pdf-studio-'));
try {
  writeFileSync(join(tmp, 'index.html'), plain);
  execFileSync('npx', ['--yes', 'staticrypt@3', join(tmp, 'index.html'),
    '--short', '--remember', '30', '--config', 'false',
    '--salt', '4870cc225c402900edc94a95fb3671fc',
    '--template-title', 'PDF Studio',
    '--template-instructions', 'Enter the password to open PDF Studio.',
    '--template-button', 'Open',
    '-d', join(tmp, 'out')], { stdio: 'inherit', env: { ...process.env } });
  let enc = readFileSync(join(tmp, 'out', 'index.html'), 'utf8');
  enc = insertBefore(enc, '</head>', part('pwa-outer-head.html'), false);
  writeFileSync(join(root, 'index.html'), enc);
  console.log('Wrote index.html');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
