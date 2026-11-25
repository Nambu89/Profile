import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkParity } from './i18n-parity.mjs';

const KEYS = ['title', 'sector', 'metrics'];

test('paridad completa pasa', () => {
  const r = checkParity(
    [{ slug: 'a', keys: KEYS }],
    [{ slug: 'a', keys: KEYS }]
  );
  assert.equal(r.ok, true);
  assert.deepEqual(r.errors, []);
});

test('slug que falta en inglés falla y lo nombra', () => {
  const r = checkParity(
    [{ slug: 'a', keys: KEYS }, { slug: 'b', keys: KEYS }],
    [{ slug: 'a', keys: KEYS }]
  );
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('b') && e.includes('en')));
});

test('slug que sobra en inglés también falla', () => {
  const r = checkParity(
    [{ slug: 'a', keys: KEYS }],
    [{ slug: 'a', keys: KEYS }, { slug: 'z', keys: KEYS }]
  );
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('z')));
});

test('frontmatter con claves distintas falla y nombra la clave', () => {
  const r = checkParity(
    [{ slug: 'a', keys: ['title', 'sector', 'featured'] }],
    [{ slug: 'a', keys: ['title', 'sector'] }]
  );
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('featured')));
});

test('el orden de las claves no importa', () => {
  const r = checkParity(
    [{ slug: 'a', keys: ['title', 'sector'] }],
    [{ slug: 'a', keys: ['sector', 'title'] }]
  );
  assert.equal(r.ok, true);
});

import { findSpanishLeaks } from './i18n-parity.mjs';

test('findSpanishLeaks detecta unidades en castellano en una cifra', () => {
  const { ok, errors } = findSpanishLeaks([
    { file: 'en/x.mdx', lines: ['  - { value: "2 meses", label: "to deliver" }'] },
  ]);
  assert.equal(ok, false);
  assert.match(errors[0], /en\/x\.mdx:1/);
});

test('findSpanishLeaks acepta texto en inglés y salta keywords', () => {
  const { ok } = findSpanishLeaks([
    { file: 'en/y.mdx', lines: ['  - { value: "2 months", label: "to deliver" }', 'keywords: [automatización]'] },
  ]);
  assert.equal(ok, true);
});
