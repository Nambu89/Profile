/**
 * Guardia de invariantes estructurales sobre el dist/ real.
 *
 * Sustituye a qa-prerender-test.mjs, cuyo defecto era hardcodear el copy
 * renderizado como needles ("Arquitectura, liderazgo técnico e IA en
 * producción" dentro del test): cambiar una frase del sitio lo ponía en rojo
 * sin que nada estuviera roto. Una guardia con falsos positivos se acaba
 * ignorando, y una que se ignora no protege nada.
 *
 * Este test no conoce ni una frase del copy. Comprueba forma, no contenido:
 * cada dist/**\/index.html tiene exactamente un <h1>, <title> y meta
 * description no vacíos, canonical absoluto sobre el dominio real, JSON-LD
 * parseable si existe, y su canonical presente en el sitemap. A nivel de
 * sitio: los slugs de caso existen como HTML en ambos idiomas, sus gemelos
 * markdown existen y no están vacíos, y llms.txt los menciona. Sobrevive a
 * reescribir todo el copy del sitio; falla de verdad si una página pierde su
 * <h1>, su canonical, o si un gemelo .md se queda vacío.
 *
 * Los slugs de caso se leen de src/content/cases/es/*.mdx (la misma fuente
 * que usa scripts/guard-i18n.mjs), no de una lista fija: si mañana hay 8
 * casos en vez de 7, este test los sigue sin tocarlo.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SITE_ORIGIN } from './stamp.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = join(ROOT, 'dist');
const BUILD_HINT = 'ejecuta `npm run build` antes de este test';

/** Todos los index.html emitidos, recursivamente. */
function htmlFiles(dir) {
    return readdirSync(dir).flatMap((name) => {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) return htmlFiles(full);
        return name === 'index.html' ? [full] : [];
    });
}

/** Ruta legible relativa a dist/, con barras normales en Windows. */
function relative(file) {
    return file.slice(DIST.length).replace(/\\/g, '/');
}

function h1Count(html) {
    return (html.match(/<h1[\s>]/g) || []).length;
}

function titleOf(html) {
    return html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? '';
}

function descriptionOf(html) {
    return html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim() ?? '';
}

function canonicalOf(html) {
    return html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? null;
}

function jsonLdBlocksOf(html) {
    return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
        .map((m) => m[1]);
}

const distExists = existsSync(DIST);
const pages = distExists
    ? htmlFiles(DIST).map((file) => ({ file, rel: relative(file), html: readFileSync(file, 'utf8') }))
    : [];

const sitemapPath = join(DIST, 'sitemap-0.xml');
const sitemapExists = distExists && existsSync(sitemapPath);
const sitemap = sitemapExists ? readFileSync(sitemapPath, 'utf8') : null;

test('dist/ existe', () => {
    assert.ok(distExists, `dist/ no existe — ${BUILD_HINT}`);
});

test('dist/ contiene al menos un index.html', () => {
    assert.ok(pages.length > 0, `no se encontró ningún index.html en dist/ — ${BUILD_HINT}`);
});

test('dist/sitemap-0.xml existe', () => {
    assert.ok(sitemapExists, `dist/sitemap-0.xml no existe — ${BUILD_HINT}`);
});

for (const page of pages) {
    test(`${page.rel}: exactamente un <h1>`, () => {
        const count = h1Count(page.html);
        assert.equal(count, 1, `${page.rel} tiene ${count} <h1>, se esperaba exactamente 1`);
    });

    test(`${page.rel}: <title> y <meta description> no vacíos`, () => {
        assert.ok(titleOf(page.html).length > 0, `${page.rel}: <title> ausente o vacío`);
        assert.ok(descriptionOf(page.html).length > 0, `${page.rel}: <meta name="description"> ausente o vacía`);
    });

    test(`${page.rel}: canonical absoluto sobre ${SITE_ORIGIN}`, () => {
        const canonical = canonicalOf(page.html);
        assert.ok(canonical, `${page.rel}: no declara <link rel="canonical">`);
        assert.ok(
            canonical.startsWith(`${SITE_ORIGIN}/`),
            `${page.rel}: canonical "${canonical}" no es absoluto sobre ${SITE_ORIGIN}`
        );
    });

    test(`${page.rel}: JSON-LD (si existe) parsea`, () => {
        const blocks = jsonLdBlocksOf(page.html);
        blocks.forEach((body, i) => {
            try {
                JSON.parse(body);
            } catch (err) {
                assert.fail(`${page.rel}: bloque JSON-LD #${i + 1} no parsea — ${err.message}`);
            }
        });
    });

    test(`${page.rel}: su canonical aparece en el sitemap`, () => {
        assert.ok(sitemapExists, `dist/sitemap-0.xml no existe — ${BUILD_HINT}`);
        const canonical = canonicalOf(page.html);
        assert.ok(canonical, `${page.rel}: no tiene canonical que comprobar contra el sitemap`);
        assert.ok(
            sitemap.includes(`<loc>${canonical}</loc>`),
            `${page.rel}: su canonical (${canonical}) no aparece en dist/sitemap-0.xml`
        );
    });
}

// ---------------------------------------------------------------------------
// Invariantes de sitio: casos en ambos idiomas + gemelos markdown + llms.txt
// ---------------------------------------------------------------------------

const CASES_ES_DIR = join(ROOT, 'src/content/cases/es');
const caseSlugs = existsSync(CASES_ES_DIR)
    ? readdirSync(CASES_ES_DIR)
        .filter((f) => f.endsWith('.mdx'))
        .map((f) => f.replace(/\.mdx$/, ''))
        .sort()
    : [];

test('hay slugs de caso que comprobar (src/content/cases/es/*.mdx)', () => {
    assert.ok(caseSlugs.length > 0, 'no se encontraron .mdx en src/content/cases/es');
});

for (const slug of caseSlugs) {
    test(`caso "${slug}": existe como HTML en ambos idiomas`, () => {
        const esHtml = join(DIST, 'casos', slug, 'index.html');
        const enHtml = join(DIST, 'en', 'cases', slug, 'index.html');
        assert.ok(existsSync(esHtml), `falta dist/casos/${slug}/index.html`);
        assert.ok(existsSync(enHtml), `falta dist/en/cases/${slug}/index.html`);
    });

    test(`caso "${slug}": existen sus gemelos markdown y no están vacíos`, () => {
        const esMd = join(DIST, 'casos', `${slug}.md`);
        const enMd = join(DIST, 'en', 'cases', `${slug}.md`);
        assert.ok(existsSync(esMd), `falta dist/casos/${slug}.md`);
        assert.ok(existsSync(enMd), `falta dist/en/cases/${slug}.md`);
        assert.ok(readFileSync(esMd, 'utf8').trim().length > 0, `dist/casos/${slug}.md está vacío`);
        assert.ok(readFileSync(enMd, 'utf8').trim().length > 0, `dist/en/cases/${slug}.md está vacío`);
    });
}

test('dist/llms.txt existe y menciona todos los casos', () => {
    const llmsPath = join(DIST, 'llms.txt');
    assert.ok(existsSync(llmsPath), `dist/llms.txt no existe — ${BUILD_HINT}`);
    const llms = readFileSync(llmsPath, 'utf8');
    for (const slug of caseSlugs) {
        assert.ok(llms.includes(slug), `dist/llms.txt no menciona el caso "${slug}"`);
    }
});

// --- ChatDemo: los proyectos con demo emiten trigger + dialog en la home ---
test('la home ES emite botón "probar demo" y un <dialog> para los demos', () => {
    const home = pages.find((p) => p.rel === '/index.html');
    assert.ok(home, `no se encontró dist/index.html — ${BUILD_HINT}`);
    const openers = (home.html.match(/data-demo-open="/g) || []).length;
    const dialogs = (home.html.match(/<dialog\b/g) || []).length;
    assert.ok(openers >= 2, `esperados >=2 data-demo-open (Impuestify + OpoGuardia), hay ${openers}`);
    assert.ok(dialogs >= 2, `esperados >=2 <dialog>, hay ${dialogs}`);
});

test('la home EN también emite los triggers de demo', () => {
    const home = pages.find((p) => p.rel === '/en/index.html');
    assert.ok(home, `no se encontró dist/en/index.html — ${BUILD_HINT}`);
    const openers = (home.html.match(/data-demo-open="/g) || []).length;
    assert.ok(openers >= 2, `EN: esperados >=2 data-demo-open, hay ${openers}`);
    const dialogs = (home.html.match(/<dialog\b/g) || []).length;
    assert.ok(dialogs >= 2, `EN: esperados >=2 <dialog>, hay ${dialogs}`);
});
