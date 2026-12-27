import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLangFromUrl, useTranslations, localizedPath } from './utils.ts';
import { ui } from './ui.ts';

test('getLangFromUrl devuelve siempre español (es)', () => {
  assert.equal(getLangFromUrl(new URL('https://x.dev/')), 'es');
  assert.equal(getLangFromUrl(new URL('https://x.dev/casos/foo')), 'es');
  assert.equal(getLangFromUrl(new URL('https://x.dev/en/')), 'es');
  assert.equal(getLangFromUrl(new URL('https://x.dev/fr/')), 'es');
});

test('useTranslations devuelve la cadena en español y la propia clave si falta', () => {
  const t = useTranslations('es');
  assert.equal(typeof t('nav.about'), 'string');
  assert.notEqual(t('nav.about'), 'nav.about');
  assert.equal(t('clave.que.no.existe'), 'clave.que.no.existe');
});

test('localizedPath normaliza rutas sin prefijo de idioma', () => {
  assert.equal(localizedPath('es', '/casos'), '/casos');
  assert.equal(localizedPath('es', 'casos'), '/casos');
});

test('useTranslations y localizedPath ignoran idiomas inválidos y usan es', () => {
  assert.equal(localizedPath('constructor', '/casos'), '/casos');
  assert.equal(localizedPath('__proto__', '/casos'), '/casos');
  const t = useTranslations('constructor');
  assert.equal(t('nav.about'), ui.es['nav.about']);
});
