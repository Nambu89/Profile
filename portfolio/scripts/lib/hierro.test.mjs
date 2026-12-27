/**
 * Unit tests for scripts/lib/hierro.mjs (pure functions, no I/O).
 * Run: node --test scripts/lib/hierro.test.mjs  (from portfolio/)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { getLatestPublishedAlbum } from './hierro.mjs';

const BASE_ALBUMS = [
  {
    slug: 'la-reconquista',
    number: 'I',
    title: 'La Reconquista',
    cover: { src: '/img/disco-1.webp' },
    status: { es: 'Ya disponible' },
  },
  {
    slug: 'la-forja-de-un-imperio',
    number: 'II',
    title: 'La Forja de un Imperio',
    releaseDate: '2026-08-09',
    status: { es: 'Ya disponible' },
  },
  {
    slug: 'que-lo-cuente-europa',
    number: 'III',
    title: 'Que lo cuente Europa',
    cover: { src: '/img/disco-3.webp' },
    releaseDate: '2026-11-23',
    status: { es: 'Ya disponible' },
  },
];

test('getLatestPublishedAlbum returns Disco III from the current discography', () => {
  const result = getLatestPublishedAlbum(BASE_ALBUMS);
  assert.ok(result);
  assert.equal(result.album.slug, 'que-lo-cuente-europa');
  assert.equal(result.album.number, 'III');
  assert.deepEqual(result.cover, { src: '/img/disco-3.webp' });
});

test('getLatestPublishedAlbum picks a newly appended Disco IV with a newer releaseDate', () => {
  const updated = [
    ...BASE_ALBUMS,
    {
      slug: 'nuevo-disco',
      number: 'IV',
      title: 'El Sol no se Pone',
      cover: { src: '/img/disco-4.webp' },
      releaseDate: '2027-02-15',
      status: { es: 'Ya disponible' },
    },
  ];
  const result = getLatestPublishedAlbum(updated);
  assert.equal(result.album.slug, 'nuevo-disco');
  assert.deepEqual(result.cover, { src: '/img/disco-4.webp' });
});

test('getLatestPublishedAlbum picks a newly appended Disco IV without releaseDate by array order', () => {
  const updated = [
    ...BASE_ALBUMS,
    {
      slug: 'disco-sin-fecha',
      number: 'IV',
      title: 'Ultimo Capitulo',
      cover: { src: '/img/disco-4b.webp' },
      status: { es: 'Ya disponible' },
    },
  ];
  const result = getLatestPublishedAlbum(updated);
  assert.equal(result.album.slug, 'disco-sin-fecha');
  assert.deepEqual(result.cover, { src: '/img/disco-4b.webp' });
});

test('getLatestPublishedAlbum picks the newest releaseDate even if placed earlier in the array', () => {
  const reordered = [
    {
      slug: 'mas-reciente',
      number: 'IV',
      title: 'Nuevo Frente',
      cover: { src: '/img/front.webp' },
      releaseDate: '2027-04-01',
      status: { es: 'Ya disponible' },
    },
    ...BASE_ALBUMS,
  ];
  const result = getLatestPublishedAlbum(reordered);
  assert.equal(result.album.slug, 'mas-reciente');
});

test('getLatestPublishedAlbum ignores upcoming unpublished drafts', () => {
  const withDraft = [
    ...BASE_ALBUMS,
    {
      slug: 'borrador-iv',
      number: 'IV',
      title: 'En Camino',
      cover: { src: '/img/draft.webp' },
      releaseDate: '2027-06-01',
      status: { es: 'Próximamente' },
    },
  ];
  const result = getLatestPublishedAlbum(withDraft);
  assert.equal(result.album.slug, 'que-lo-cuente-europa');
});

test('getLatestPublishedAlbum falls back to newest available cover if latest published album omits cover', () => {
  const noCoverLatest = [
    ...BASE_ALBUMS,
    {
      slug: 'sin-portada-local',
      number: 'IV',
      title: 'Edicion Digital',
      releaseDate: '2027-01-20',
      status: { es: 'Ya disponible' },
    },
  ];
  const result = getLatestPublishedAlbum(noCoverLatest);
  assert.equal(result.album.slug, 'sin-portada-local');
  assert.deepEqual(result.cover, { src: '/img/disco-3.webp' });
});
