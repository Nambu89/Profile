/**
 * Invariantes estructurales de dist/404.html (solo español).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILE = join(ROOT, 'dist', '404.html');
const HINT = 'ejecuta `npm run build` antes de este test';

const exists = existsSync(FILE);
const html = exists ? readFileSync(FILE, 'utf8') : '';

test('dist/404.html existe', () => {
  assert.ok(exists, `dist/404.html no existe — ${HINT}`);
});

test('la 404 es noindex', () => {
  assert.match(html, /<meta name="robots" content="[^"]*noindex[^"]*"/i);
});

test('la 404 solo muestra contenido en español', () => {
  assert.match(html, /data-lang-block="es"/);
  assert.doesNotMatch(html, /data-lang-block="en"/);
  assert.doesNotMatch(html, /href="\/en\//);
});

test('la 404 enlaza de vuelta al inicio, casos y perfil en español', () => {
  assert.match(html, /href="\/"/);
  assert.match(html, /href="\/casos\/"/);
  assert.match(html, /href="\/perfil\/"/);
});
