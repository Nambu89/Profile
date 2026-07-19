/**
 * Guardia de reciprocidad hreflang sobre el dist REAL.
 *
 * Un par hreflang solo sirve si el alternate apunta exactamente al canonical que
 * declara la página destino. Si una página dice "mi versión inglesa es /en/cases"
 * pero esa página declara como canonical "/en/cases/", Google las trata como URLs
 * distintas y puede descartar el clúster de idiomas entero — dejando el sitio peor
 * que sin hreflang.
 *
 * Ese fallo ya ocurrió: el canonical sale de Astro.url.pathname (con barra final,
 * porque el build emite directorios) mientras que altPath lo escribía cada página
 * a mano, sin barra. Se corrigió normalizando en Base.astro; este test impide que
 * vuelva por otra vía.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = join(ROOT, 'dist');

/** Todos los index.html emitidos, recursivamente. */
function htmlFiles(dir) {
    return readdirSync(dir).flatMap((name) => {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) return htmlFiles(full);
        return name === 'index.html' ? [full] : [];
    });
}

function canonicalOf(html) {
    return html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null;
}

function alternatesOf(html) {
    return [...html.matchAll(/<link rel="alternate" hreflang="([a-z-]+)" href="([^"]+)"/g)]
        .map((m) => ({ lang: m[1], href: m[2] }));
}

test('cada alternate hreflang apunta al canonical exacto de su destino', () => {
    assert.ok(existsSync(DIST), 'dist/ no existe — ejecuta npm run build antes de este test');

    const pages = htmlFiles(DIST).map((file) => {
        const html = readFileSync(file, 'utf8');
        return { file, canonical: canonicalOf(html), alternates: alternatesOf(html) };
    });

    const withHreflang = pages.filter((p) => p.alternates.length > 0);
    assert.ok(withHreflang.length > 0, 'ninguna página emitió hreflang: el layout dejó de hacerlo');

    // Toda URL declarada como canonical por alguna página.
    const knownCanonicals = new Set(pages.map((p) => p.canonical).filter(Boolean));

    for (const page of withHreflang) {
        assert.ok(page.canonical, `${page.file} tiene hreflang pero no canonical`);

        for (const { lang, href } of page.alternates) {
            assert.ok(
                knownCanonicals.has(href),
                `${page.file}: hreflang="${lang}" apunta a ${href}, que ninguna página declara como su canonical. ` +
                `Suele ser una barra final que sobra o falta.`
            );
        }

        // La página debe apuntarse a sí misma: un clúster sin self-link no es válido.
        assert.ok(
            page.alternates.some((a) => a.href === page.canonical),
            `${page.file}: ningún alternate apunta a su propio canonical (${page.canonical})`
        );
    }
});

test('el par hreflang es recíproco entre idiomas', () => {
    assert.ok(existsSync(DIST), 'dist/ no existe — ejecuta npm run build antes de este test');

    const byCanonical = new Map();
    for (const file of htmlFiles(DIST)) {
        const html = readFileSync(file, 'utf8');
        const canonical = canonicalOf(html);
        if (canonical) byCanonical.set(canonical, { file, alternates: alternatesOf(html) });
    }

    for (const [canonical, page] of byCanonical) {
        for (const { lang, href } of page.alternates) {
            if (href === canonical) continue; // self-link
            const target = byCanonical.get(href);
            assert.ok(target, `${page.file}: alternate ${href} no corresponde a ninguna página construida`);
            assert.ok(
                target.alternates.some((a) => a.href === canonical),
                `Par roto: ${canonical} apunta a ${href} (hreflang="${lang}"), pero ${href} no apunta de vuelta. ` +
                `Un par unidireccional le dice a Google que son páginas distintas, no traducciones.`
            );
        }
    }
});
