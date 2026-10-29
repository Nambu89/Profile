import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractIds, oembedUrl, classify, mergeStatus, isLive } from './shorts-status.mjs';

const SOURCE = `
export const shorts = [
    { youtubeId: 'brP0nNAs0mI', publishAt: '2026-11-17T11:00:00+01:00' },
    { youtubeId: "maqsG_P9ekw", publishAt: '2026-10-28T10:00:00+01:00' },
    { youtubeId: 'brP0nNAs0mI' },
];`;

test('extractIds lee los ids de shorts.ts sin repetir', () => {
  assert.deepEqual(extractIds(SOURCE), ['brP0nNAs0mI', 'maqsG_P9ekw']);
});

test('oembedUrl pregunta por la URL del vídeo, codificada', () => {
  assert.equal(
    oembedUrl('maqsG_P9ekw'),
    'https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DmaqsG_P9ekw&format=json'
  );
});

test('classify: 200 es público; 401, 403 y 404 no; lo demás, desconocido', () => {
  assert.equal(classify(200), 'public');
  assert.equal(classify(401), 'private');
  assert.equal(classify(403), 'private');
  assert.equal(classify(404), 'private');
  assert.equal(classify(500), null);
  assert.equal(classify(429), null);
});

test('mergeStatus: lo desconocido no pisa lo anterior y los ids retirados salen', () => {
  const previous = { aaaaaaaaaaa: 'private', bbbbbbbbbbb: 'public', zzzzzzzzzzz: 'public' };
  const checked = { aaaaaaaaaaa: 'public', bbbbbbbbbbb: null, ccccccccccc: 'private' };
  assert.deepEqual(mergeStatus(previous, checked, ['ccccccccccc', 'aaaaaaaaaaa', 'bbbbbbbbbbb']), {
    aaaaaaaaaaa: 'public',
    bbbbbbbbbbb: 'public',
    ccccccccccc: 'private',
  });
});

test('mergeStatus devuelve las claves ordenadas (JSON estable)', () => {
  const out = mergeStatus({}, { b0000000000: 'public', a0000000000: 'public' }, ['b0000000000', 'a0000000000']);
  assert.deepEqual(Object.keys(out), ['a0000000000', 'b0000000000']);
});

test('isLive: manda YouTube; sin dato, la fecha', () => {
  const now = new Date('2026-11-10T12:00:00+01:00');
  const past = { youtubeId: 'p0000000000', publishAt: '2026-11-03T11:00:00+01:00' };
  const future = { youtubeId: 'f0000000000', publishAt: '2026-11-17T11:00:00+01:00' };
  assert.equal(isLive(past, {}, now), true);
  assert.equal(isLive(future, {}, now), false);
  // Retrasado en YouTube: la fecha ya pasó pero sigue privado
  assert.equal(isLive(past, { p0000000000: 'private' }, now), false);
  // Adelantado: aún no es la fecha pero ya es público
  assert.equal(isLive(future, { f0000000000: 'public' }, now), true);
});
