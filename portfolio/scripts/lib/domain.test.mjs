/**
 * Guardia de dominio canónico. Lee los artefactos públicos REALES (no mocks):
 * si alguno vuelve a mencionar el dominio viejo, este test falla.
 * fernandoprada.com es otro hosting (nginx), no este proyecto — apuntar ahí
 * el canonical regala la autoridad SEO a un sitio ajeno.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SITE_ORIGIN, PERSON_ID } from './stamp.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const STALE = 'fernandoprada.com';

const PUBLIC_ARTIFACTS = [
    'astro.config.mjs',
    'public/robots.txt',
    'public/llms.txt',
    'public/_headers',
    'generate-og-image.mjs',
    'scripts/fetch-articles.mjs',
];

test('SITE_ORIGIN es el dominio de producción real', () => {
    assert.equal(SITE_ORIGIN, 'https://fernandopradagorge.dev');
});

test('PERSON_ID deriva de SITE_ORIGIN', () => {
    assert.equal(PERSON_ID, `${SITE_ORIGIN}/#fernando-prada`);
});

for (const rel of PUBLIC_ARTIFACTS) {
    test(`${rel} no menciona el dominio viejo`, () => {
        const content = readFileSync(join(ROOT, rel), 'utf8');
        assert.ok(
            !content.includes(STALE),
            `${rel} todavía contiene "${STALE}" — apunta a otro hosting`
        );
    });
}

test('astro.config.mjs declara el dominio de producción real', () => {
    const config = readFileSync(join(ROOT, 'astro.config.mjs'), 'utf8');
    assert.ok(config.includes(`site: '${SITE_ORIGIN}'`));
});

test('dist/index.html emite el canonical real hacia el dominio de producción', () => {
    // astro.config.mjs declarar site: no basta — Astro no genera el <link
    // rel="canonical"> solo. Es Base.astro quien lo construye con
    // `new URL(Astro.url.pathname, Astro.site).href`, así que hay que leer el
    // HTML de verdad que sale del build, no solo el input.
    const distIndex = join(ROOT, 'dist/index.html');
    assert.ok(
        existsSync(distIndex),
        'dist/index.html no existe — ejecuta `npm run build` antes de este test'
    );
    const html = readFileSync(distIndex, 'utf8');
    assert.ok(
        html.includes(`<link rel="canonical" href="${SITE_ORIGIN}/">`),
        `dist/index.html no contiene el canonical esperado hacia ${SITE_ORIGIN}/`
    );
});

test('dist/sitemap-0.xml (generado por @astrojs/sitemap) apunta al dominio real', () => {
    // public/sitemap.xml ya no existe: era el artefacto viejo de 1 sola URL.
    // El sitemap real ahora lo genera @astrojs/sitemap en build a partir de
    // las rutas — hay que leer el dist real, no un input estático.
    const sitemapPath = join(ROOT, 'dist/sitemap-0.xml');
    assert.ok(
        existsSync(sitemapPath),
        'dist/sitemap-0.xml no existe — ejecuta `npm run build` antes de este test'
    );
    const xml = readFileSync(sitemapPath, 'utf8');
    assert.ok(xml.includes(`<loc>${SITE_ORIGIN}/</loc>`));
});

test('robots.txt referencia el sitemap-index del dominio real', () => {
    // @astrojs/sitemap emite sitemap-index.xml (que apunta a sitemap-0.xml),
    // no un sitemap.xml plano: robots.txt debe apuntar al índice o Search
    // Console recibe un 404.
    const txt = readFileSync(join(ROOT, 'public/robots.txt'), 'utf8');
    assert.ok(txt.includes(`Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`));
});
