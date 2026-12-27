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

function isNoindex(html) {
    return /<meta name="robots" content="[^"]*noindex/i.test(html);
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

    test(`${page.rel}: su canonical y presencia en sitemap respetan noindex`, () => {
        assert.ok(sitemapExists, `dist/sitemap-0.xml no existe — ${BUILD_HINT}`);
        const canonical = canonicalOf(page.html);
        assert.ok(canonical, `${page.rel}: no tiene canonical que comprobar contra el sitemap`);
        if (isNoindex(page.html)) {
            assert.ok(
                !sitemap.includes(`<loc>${canonical}</loc>`),
                `${page.rel}: es noindex pero aparece en dist/sitemap-0.xml`
            );
        } else {
            assert.ok(
                sitemap.includes(`<loc>${canonical}</loc>`),
                `${page.rel}: su canonical (${canonical}) no aparece en dist/sitemap-0.xml`
            );
        }
    });
}

test('solo español: no se emiten páginas ni enlaces internos bajo /en/', () => {
    const enPages = pages.filter((p) => p.rel.startsWith('/en/'));
    assert.deepEqual(enPages.map((p) => p.rel), [], 'no debe generarse ninguna página bajo /en/');
    for (const page of pages) {
        assert.ok(!/hreflang=/i.test(page.html), `${page.rel} no debe emitir etiquetas hreflang`);
        assert.ok(!/<a\b[^>]*href="\/en\//i.test(page.html), `${page.rel} enlaza internamente a /en/`);
    }
});

test('Hierro Hispano es noindex/nofollow, falta del sitemap y en footer va con rel="nofollow"', () => {
    const hh = pages.find((p) => p.rel === '/hierro-hispano/index.html');
    assert.ok(hh, `falta dist/hierro-hispano/index.html — ${BUILD_HINT}`);
    assert.match(hh.html, /<meta name="robots" content="noindex,\s*nofollow"/i);
    assert.ok(!sitemap.includes('/hierro-hispano/'), 'el proyecto cultural no debe estar en el sitemap');

    const home = pages.find((p) => p.rel === '/index.html');
    assert.ok(home, `falta dist/index.html — ${BUILD_HINT}`);
    const hhFooterLink = home.html.match(/<a\b[^>]*href="\/hierro-hispano\/"[^>]*>/i);
    assert.ok(hhFooterLink, 'el footer debe enlazar a /hierro-hispano/');
    assert.match(hhFooterLink[0], /rel="[^"]*\bnofollow\b[^"]*"/i);
});

const SERVICES_DIR = join(ROOT, 'src/content/services');
const serviceSlugs = existsSync(SERVICES_DIR)
    ? readdirSync(SERVICES_DIR)
        .filter((f) => f.endsWith('.mdx'))
        .map((f) => f.replace(/\.mdx$/, ''))
        .sort()
    : [];

test('todos los servicios definidos existen en dist/servicios/<slug>/index.html y sitemap', () => {
    assert.ok(serviceSlugs.length >= 13, `se esperaban 13 servicios en src/content/services/, hay ${serviceSlugs.length}`);
    assert.ok(existsSync(join(DIST, 'servicios', 'index.html')), 'falta dist/servicios/index.html');
    for (const slug of serviceSlugs) {
        const htmlPath = join(DIST, 'servicios', slug, 'index.html');
        assert.ok(existsSync(htmlPath), `falta dist/servicios/${slug}/index.html`);
        assert.ok(
            sitemap.includes(`<loc>${SITE_ORIGIN}/servicios/${slug}/</loc>`),
            `/servicios/${slug}/ no aparece en dist/sitemap-0.xml`
        );
    }
});

for (const legalSlug of ['aviso-legal', 'politica-de-privacidad', 'politica-de-cookies']) {
    test(`página legal /${legalSlug}/ existe, es noindex y no está en sitemap`, () => {
        const page = pages.find((p) => p.rel === `/${legalSlug}/index.html`);
        assert.ok(page, `falta dist/${legalSlug}/index.html — ${BUILD_HINT}`);
        assert.ok(isNoindex(page.html), `/${legalSlug}/ debe llevar noindex`);
        assert.ok(!sitemap.includes(`/${legalSlug}/`), `/${legalSlug}/ no debe aparecer en el sitemap`);
    });
}

const GUIDES_ES_DIR = join(ROOT, 'src/guides/es');
const guideSlugs = existsSync(GUIDES_ES_DIR)
    ? readdirSync(GUIDES_ES_DIR)
        .filter((f) => f.endsWith('.mdx'))
        .map((f) => f.replace(/\.mdx$/, ''))
        .sort()
    : [];

test('todas las guías definidas existen en dist/guias/<slug>/index.html y sitemap', () => {
    assert.ok(guideSlugs.length >= 36, `se esperaban 36 guías en src/guides/es/, hay ${guideSlugs.length}`);
    assert.ok(existsSync(join(DIST, 'guias', 'index.html')), 'falta dist/guias/index.html');
    for (const slug of guideSlugs) {
        const htmlPath = join(DIST, 'guias', slug, 'index.html');
        assert.ok(existsSync(htmlPath), `falta dist/guias/${slug}/index.html`);
        assert.ok(
            sitemap.includes(`<loc>${SITE_ORIGIN}/guias/${slug}/</loc>`),
            `/guias/${slug}/ no aparece en dist/sitemap-0.xml`
        );
    }
});


test('glosario semántico /glosario-ia/ existe con DefinedTermSet y está en el sitemap', () => {
    const gl = pages.find((p) => p.rel === '/glosario-ia/index.html');
    assert.ok(gl, `falta dist/glosario-ia/index.html — ${BUILD_HINT}`);
    const blocks = jsonLdBlocksOf(gl.html);
    assert.ok(blocks.length >= 1, '/glosario-ia/ debe emitir JSON-LD');
    const parsed = JSON.parse(blocks[0]);
    const hasSet = JSON.stringify(parsed).includes('"DefinedTermSet"');
    assert.ok(hasSet, '/glosario-ia/ debe declarar DefinedTermSet en JSON-LD');
    assert.ok(
        sitemap.includes(`<loc>${SITE_ORIGIN}/glosario-ia/</loc>`),
        '/glosario-ia/ no aparece en dist/sitemap-0.xml'
    );
});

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
    test(`caso "${slug}": existe como HTML en español`, () => {
        const esHtml = join(DIST, 'casos', slug, 'index.html');
        assert.ok(existsSync(esHtml), `falta dist/casos/${slug}/index.html`);
    });

    test(`caso "${slug}": existe su gemelo markdown y no está vacío`, () => {
        const esMd = join(DIST, 'casos', `${slug}.md`);
        assert.ok(existsSync(esMd), `falta dist/casos/${slug}.md`);
        assert.ok(readFileSync(esMd, 'utf8').trim().length > 0, `dist/casos/${slug}.md está vacío`);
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

// --- Demos en vivo retiradas (nov 2026): las cards de proyecto ya no emiten
// botón de demo ni <dialog>. Las APIs de demo ya no existen.
for (const rel of ['/index.html']) {
    test(`${rel} no emite demos en vivo de proyectos`, () => {
        const home = pages.find((p) => p.rel === rel);
        assert.ok(home, `no se encontró dist${rel} — ${BUILD_HINT}`);
        const openers = (home.html.match(/data-demo-open="/g) || []).length;
        assert.equal(openers, 0, `${rel}: quedan ${openers} data-demo-open`);
        assert.ok(!home.html.includes('/api/demo/'), `${rel}: queda una llamada a /api/demo/`);
    });
}
