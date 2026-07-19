import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLangFromUrl, useTranslations, localizedPath } from './utils.ts';
import { ui } from './ui.ts';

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

// Hallazgo 1: `in` recorre la cadena de prototipos, así que miembros de
// Object.prototype se colaban como idiomas "válidos". Object.hasOwn no debe
// dejarse engañar por ninguno de estos.
test('getLangFromUrl: miembros de Object.prototype no son idiomas válidos', () => {
  assert.equal(getLangFromUrl(new URL('https://x.dev/constructor/foo')), 'es');
  assert.equal(getLangFromUrl(new URL('https://x.dev/toString/foo')), 'es');
  assert.equal(getLangFromUrl(new URL('https://x.dev/hasOwnProperty/foo')), 'es');
  assert.equal(getLangFromUrl(new URL('https://x.dev/__proto__/foo')), 'es');
});

// Hallazgo 2: las tres funciones exportadas deben defenderse de un `lang`
// inválido llegado por llamada directa, no solo vía getLangFromUrl.
test('localizedPath: un lang inválido cae a defaultLang en vez de producir una URL rota', () => {
  assert.equal(localizedPath('constructor', '/casos'), '/casos');
  assert.equal(localizedPath('__proto__', '/casos'), '/casos');
});

test('useTranslations: un lang inválido cae a defaultLang', () => {
  const t = useTranslations('constructor');
  assert.equal(t('nav.about'), ui.es['nav.about']);
});

// Hallazgo 3: guardia de simetría entre ui.es y ui.en. El patrón
// `as const satisfies Record<Lang, Record<string, string>>` no obliga a
// TypeScript a comprobar que ambos idiomas tengan el mismo conjunto de
// claves, así que un edit futuro puede desincronizarlos en silencio.
test('ui: es y en tienen exactamente el mismo conjunto de claves', () => {
  const esKeys = new Set(Object.keys(ui.es));
  const enKeys = new Set(Object.keys(ui.en));

  const missingInEn = [...esKeys].filter((k) => !enKeys.has(k));
  const missingInEs = [...enKeys].filter((k) => !esKeys.has(k));

  assert.deepEqual(
    { missingInEn, missingInEs },
    { missingInEn: [], missingInEs: [] },
    `Claves desincronizadas entre ui.es y ui.en — faltan en en: [${missingInEn.join(', ')}], faltan en es: [${missingInEs.join(', ')}]`
  );
});
