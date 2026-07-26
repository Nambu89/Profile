/**
 * Invariantes estructurales de dist/404.html. No conoce ni una frase de copy:
 * comprueba que la 404 existe, es noindex, trae ambos bloques de idioma y el
 * script que alterna por prefijo /en/, y links de vuelta. Requiere `npm run build`.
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

test('la 404 trae ambos bloques de idioma', () => {
  assert.match(html, /data-lang-block="es"/);
  assert.match(html, /data-lang-block="en"/);
});

test('la 404 trae el script que alterna por prefijo /en/', () => {
  assert.ok(html.includes("/en/"), 'el script debe comprobar el prefijo /en/');
  assert.match(html, /data-lang-block/);
});

test('la 404 enlaza de vuelta al inicio en ambos idiomas', () => {
  assert.match(html, /href="\/"/);
  assert.match(html, /href="\/en\/"/);
});
