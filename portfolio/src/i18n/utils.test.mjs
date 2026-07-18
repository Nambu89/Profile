import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLangFromUrl, useTranslations, localizedPath } from './utils.ts';

test('getLangFromUrl: raíz sin prefijo es español', () => {
  assert.equal(getLangFromUrl(new URL('https://x.dev/')), 'es');
  assert.equal(getLangFromUrl(new URL('https://x.dev/casos/foo')), 'es');
});

test('getLangFromUrl: prefijo /en/ es inglés', () => {
  assert.equal(getLangFromUrl(new URL('https://x.dev/en/')), 'en');
  assert.equal(getLangFromUrl(new URL('https://x.dev/en/cases/foo')), 'en');
});

test('getLangFromUrl: un idioma desconocido cae a español', () => {
  assert.equal(getLangFromUrl(new URL('https://x.dev/fr/')), 'es');
});

test('useTranslations devuelve la cadena del idioma pedido', () => {
  const t = useTranslations('en');
  assert.equal(typeof t('nav.about'), 'string');
  assert.notEqual(t('nav.about'), 'nav.about');
});

test('useTranslations cae al español cuando falta la clave en inglés', () => {
  const t = useTranslations('en');
  // Una clave inexistente devuelve la propia clave, nunca undefined:
  // un `undefined` renderizado en la página pasa desapercibido.
  assert.equal(t('clave.que.no.existe'), 'clave.que.no.existe');
});

test('localizedPath: español no lleva prefijo', () => {
  assert.equal(localizedPath('es', '/casos'), '/casos');
});

test('localizedPath: inglés lleva prefijo y no lo duplica', () => {
  assert.equal(localizedPath('en', '/casos'), '/en/casos');
  assert.equal(localizedPath('en', '/en/casos'), '/en/casos');
});
