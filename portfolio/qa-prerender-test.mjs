/**
 * qa-prerender-test.mjs — QA of the BUILT dist/, not the dev server.
 * Run after `npm run build` (which runs prebuild stamping + postbuild prerender):
 *
 *     npm run build && node qa-prerender-test.mjs
 *
 * Serves dist/ with `vite preview` (Node API — no spawned process to orphan on
 * Windows) and asserts what a crawler with NO JavaScript actually receives:
 *   - real rendered text from all 7 sections + the 4 article cards
 *   - the SEO stamps (llms.txt, sitemap.xml) and parseable JSON-LD
 *   - and that the prerender did NOT bake in things it must strip: residual
 *     inline opacity, third-party scripts, lazy-chunk <link> preloads.
 * Plus responsive screenshots of hero + articles at 375 and 1440.
 *
 * Exit 0 if every check passes, exit 1 otherwise. Screenshots -> qa-screenshots/.
 */
import { chromium } from 'playwright';
import { preview } from 'vite';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)));
const PORT = 4199;
const BASE = `http://localhost:${PORT}`;

// The prerender runs the page with locale es-ES, so the snapshot is the Spanish
// copy. These needles are the rendered text of each section — none of them exist
// in the pre-build index.html shell, so a passing check PROVES the prerender ran
// (a stale SPA shell would fail every one of them).
const SECTION_CONTENT = [
    // The h1 is split into one <span> per character (SplitChars), so the plain
    // name is not contiguous in the markup — its aria-label is the readable copy.
    ['hero', 'aria-label="Fernando Prada"'],
    ['hero', 'Arquitecturas multiagente, RAG y gobierno de IA'],
    ['about', 'Arquitectura, liderazgo técnico e IA en producción'],
    ['journey', 'Evolución profesional'],
    ['enterprise', 'Arquitecturas multiagente y sistemas de IA en organizaciones grandes'],
    ['projects', 'Productos propios con IA en producción'],
    ['talks', 'Lo que cuento en conferencias'],
    ['leadership', 'Workshops, transferencia y adopción técnica'],
    ['articles', 'Lo que escribo sobre IA en MSTechGeeks'],
    ['skills', 'Tecnologías y herramientas'],
    ['contact', '¿Tienes un proyecto en mente?']
];

const SECTION_IDS = ['hero', 'about', 'journey', 'projects', 'articles', 'skills', 'contact'];

// Chunks that must load lazily. Vite's preload helper injects a
// <link rel="modulepreload"|"stylesheet"> per chunk as they mount during the
// prerender; baked into the snapshot they would defeat the lazy-loading.
const LAZY_CHUNKS = [
    'About', 'Journey', 'Projects', 'Articles', 'Skills', 'Contact',
    'SectionTitle', 'FerBot', 'FloatingOrb', 'three', 'useLocalized'
];

const checks = [];
const record = (name, pass, detail = '') => checks.push({ name, pass, detail });

/** Slice one <section id="…">…</section> out of the snapshot (no nested <section> in this app). */
function sectionHtml(html, id) {
    const match = html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));
    return match ? match[0] : '';
}

async function run() {
    if (!existsSync(resolve(ROOT, 'dist/index.html'))) {
        console.error('dist/index.html not found. Run "npm run build" first.');
        process.exit(1);
    }
    mkdirSync(resolve(ROOT, 'qa-screenshots'), { recursive: true });

    const articles = JSON.parse(readFileSync(resolve(ROOT, 'src/data/articles.json'), 'utf8'));
    const server = await preview({ root: ROOT, preview: { port: PORT, strictPort: true } });

    try {
        // ---- Raw HTML: exactly what a crawler sees, no JS executed ----
        const html = await (await fetch(`${BASE}/`)).text();

        for (const id of SECTION_IDS) {
            record(`section id: ${id}`, html.includes(`id="${id}"`));
        }

        for (const [id, needle] of SECTION_CONTENT) {
            // Assert the copy sits INSIDE its own <section>, not in a meta tag.
            record(`content in #${id}: ${needle.slice(0, 26)}`, sectionHtml(html, id).includes(needle));
        }

        // Article titles: they also appear in the ItemList JSON-LD of the static
        // shell, so only their presence inside the rendered #articles cards proves
        // the section itself was prerendered.
        const articlesHtml = sectionHtml(html, 'articles');
        record('articles: section is non-empty', articlesHtml.length > 500, `${articlesHtml.length} chars`);
        for (const article of articles) {
            record(`article card: ${article.title.slice(0, 34)}`, articlesHtml.includes(article.title));
        }

        // ---- Prerender hygiene: what must NOT be in the snapshot ----
        const opacity = [...html.matchAll(/style="[^"]*opacity:\s*0(\.\d+)?[^"]*"/gi)];
        record('no residual inline opacity < 1', opacity.length === 0, opacity.length ? `${opacity.length} found` : '');

        const thirdParty = [...html.matchAll(
            /<script\b[^>]*src="[^"]*(?:cal\.com|vercel-insights|vercel-scripts|_vercel)[^"]*"/gi
        )];
        record('no third-party scripts baked in', thirdParty.length === 0, thirdParty.length ? `${thirdParty.length} found` : '');

        const lazyLinks = [...html.matchAll(
            new RegExp(`<link\\b[^>]*href="/assets/(?:${LAZY_CHUNKS.join('|')})-[^"]*"`, 'gi')
        )];
        record('no lazy-chunk <link> leaked', lazyLinks.length === 0, lazyLinks.length ? `${lazyLinks.length} found` : '');

        // ---- JSON-LD ----
        const blocks = [...html.matchAll(
            /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
        )];
        record('JSON-LD: at least one block', blocks.length > 0, `${blocks.length} blocks`);
        blocks.forEach(([, body], i) => {
            let pass = true;
            let detail = '';
            try {
                JSON.parse(body);
            } catch (err) {
                pass = false;
                detail = err.message;
            }
            record(`JSON-LD: block ${i + 1} parses`, pass, detail);
        });

        // ---- SEO stamps written by prebuild (stamp-seo.mjs) ----
        const llms = await (await fetch(`${BASE}/llms.txt`)).text();
        record('llms.txt: "## Articles" section', llms.includes('## Articles'));
        record('llms.txt: "Last updated" line', llms.includes('Last updated'));

        const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
        const lastmod = sitemap.match(/<lastmod>(\d{4}-\d{2}-\d{2})/);
        if (!lastmod) {
            record('sitemap.xml: <lastmod> present', false);
        } else {
            const ageDays = Math.abs(Date.now() - new Date(lastmod[1]).getTime()) / 86_400_000;
            record('sitemap.xml: <lastmod> recent (<= 3d)', ageDays <= 3, lastmod[1]);
        }

        // ---- Responsive smoke: hero + articles at 375 and 1440 ----
        const browser = await chromium.launch();
        const viewports = [
            { name: 'mobile-375', width: 375, height: 812 },
            { name: 'desktop-1440', width: 1440, height: 900 }
        ];
        for (const vp of viewports) {
            const context = await browser.newContext({
                viewport: { width: vp.width, height: vp.height },
                locale: 'es-ES'
            });
            const page = await context.newPage();
            await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30_000 });
            await page.waitForTimeout(2000); // hydration + GSAP entrance

            const hero = await page.$('#hero');
            if (hero) await hero.screenshot({ path: resolve(ROOT, `qa-screenshots/prerender-${vp.name}-hero.png`) });
            record(`screenshot: ${vp.name} hero`, Boolean(hero));

            await page.evaluate(() => document.getElementById('articles')?.scrollIntoView());
            await page.waitForTimeout(1500); // lazy chunk + ScrollTrigger entrance
            const articlesEl = await page.$('#articles');
            if (articlesEl) {
                await articlesEl.screenshot({ path: resolve(ROOT, `qa-screenshots/prerender-${vp.name}-articles.png`) });
            }
            record(`screenshot: ${vp.name} articles`, Boolean(articlesEl));

            await context.close();
        }
        await browser.close();
    } finally {
        await server.close();
    }

    console.log('\n=== PRERENDER QA RESULTS ===\n');
    console.log('Check                                            | Status | Detail');
    console.log('-------------------------------------------------|--------|-------');
    for (const c of checks) {
        console.log(`${c.name.padEnd(49)}| ${(c.pass ? 'PASS' : 'FAIL').padEnd(7)}| ${c.detail}`);
    }
    const failures = checks.filter((c) => !c.pass).length;
    console.log(`\n${checks.length - failures}/${checks.length} checks passed. Screenshots saved to qa-screenshots/`);
    process.exit(failures ? 1 : 0);
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
