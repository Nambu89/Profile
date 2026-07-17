#!/usr/bin/env node
/**
 * prerender.mjs — postbuild step. Serves dist/ with `vite preview`, loads the
 * page in headless Chromium (reduced motion, es-ES locale, 1440x900), scrolls
 * to mount every lazy section, then snapshots the rendered DOM back into
 * dist/index.html so non-JS crawlers (GPTBot, ClaudeBot, PerplexityBot) see
 * real content.
 *
 * README:
 * - NEVER fails the build: any error -> console.warn + exit 0, dist/index.html
 *   is left as the original SPA shell.
 * - Vercel: the FIRST build on a fresh image downloads Chromium via
 *   `npx playwright install --with-deps chromium`, so it can take a few
 *   minutes longer.
 * - React re-mounts over the prerendered HTML with createRoot (same content,
 *   imperceptible flash) — this is intentional, see design doc §2.
 * - Third-party runtime scripts (Cal.com embed, Vercel Analytics) are blocked
 *   during the prerender AND stripped from the snapshot: baked-in tags would
 *   load eagerly on every visit and get re-injected after hydration (double
 *   pageviews).
 * - Same story for <link> tags: mounting the lazy sections makes Vite's preload
 *   helper inject <link rel="modulepreload"> / <link rel="stylesheet"> for each
 *   chunk into <head>. Baked into the snapshot they would eagerly (and, for CSS,
 *   render-blockingly) load every lazy chunk on every visit — the exact opposite
 *   of lazy-loading them. Only the links present in the original shell survive.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PORTS = [4173, 4174, 4175];
const SECTION_SELECTORS = ['#about', '#journey', '#projects', '#articles', '#skills', '#contact'];
// Runtime-injected third-party hosts that must not run during the prerender
// nor leak into the snapshot (Cal.com embed, Vercel Analytics).
const BLOCKED_HOSTS = /app\.cal\.com|_vercel\/insights|va\.vercel-scripts\.com/;
const THIRD_PARTY_SCRIPT_SELECTOR =
    'script[src*="cal.com"], script[src*="vercel-insights"], script[src*="vercel-scripts"], script[src*="_vercel"]';

/** href values of every <link> in the original build shell — the allowlist for the snapshot. */
function shellLinkHrefs(html) {
    return [...html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/gi)].map((m) => m[1]);
}

function startPreview(port) {
    return spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], {
        cwd: ROOT,
        shell: true,
        stdio: 'ignore',
        // POSIX: own process group, so killTree can signal the whole tree
        // (shell wrapper AND vite) — child.kill alone only hits the shell.
        detached: process.platform !== 'win32'
    });
}

async function waitForServer(url, timeoutMs) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        try {
            const res = await fetch(url);
            if (res.ok) return true;
        } catch {
            /* server not up yet */
        }
        await new Promise((r) => setTimeout(r, 500));
    }
    return false;
}

function killTree(child) {
    if (!child || child.killed) return;
    if (process.platform === 'win32') {
        spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
        // Negative pid targets the detached process group (see startPreview),
        // killing shell wrapper + vite together. Fallback: direct signal.
        try {
            process.kill(-child.pid, 'SIGTERM');
        } catch {
            child.kill('SIGTERM');
        }
    }
}

function installChromium() {
    console.warn('[prerender] chromium launch failed — running `npx playwright install --with-deps chromium`...');
    const withDeps = spawnSync('npx', ['playwright', 'install', '--with-deps', 'chromium'], {
        cwd: ROOT,
        shell: true,
        stdio: 'inherit'
    });
    if (withDeps.status !== 0) {
        // --with-deps needs apt/root; fall back to a plain browser download.
        console.warn('[prerender] install --with-deps failed — retrying without --with-deps...');
        spawnSync('npx', ['playwright', 'install', 'chromium'], { cwd: ROOT, shell: true, stdio: 'inherit' });
    }
}

/**
 * Vercel's build image is Amazon Linux and lacks the shared libraries Chromium
 * links against (libnspr4, libnss3...). Playwright downloads the browser fine
 * — it just can't start it — and `install --with-deps` can't help either: it
 * shells out to apt, and there is neither apt nor root here. @sparticuz/chromium
 * ships a Chromium built for this exact platform, carrying its own libs.
 * playwright drives it over CDP via executablePath, so playwright-core is not
 * needed on top.
 */
async function launchVercelChromium() {
    const { chromium } = await import('playwright');
    const { default: sparticuz } = await import('@sparticuz/chromium');
    return chromium.launch({
        headless: true,
        executablePath: await sparticuz.executablePath(),
        args: sparticuz.args
    });
}

async function launchChromium() {
    // Straight to the bundled build on Vercel: the stock one provably cannot
    // start there, so trying it first only burns ~10s downloading a dead binary.
    if (process.env.VERCEL) return launchVercelChromium();

    const { chromium } = await import('playwright');
    try {
        return await chromium.launch({ headless: true });
    } catch {
        installChromium();
        return await chromium.launch({ headless: true }); // second failure -> main catch
    }
}

/** Scroll through the (growing) document to trigger lazy sections / ScrollTriggers. */
function scrollThrough(page) {
    return page.evaluate(async () => {
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        let y = 0;
        while (y < document.body.scrollHeight) {
            y += 600;
            window.scrollTo(0, y);
            await sleep(150);
        }
    });
}

async function main() {
    const distIndex = resolve(ROOT, 'dist/index.html');
    if (!existsSync(distIndex)) {
        console.warn('[prerender] dist/index.html not found — run vite build first. Skipping.');
        return;
    }

    // Read BEFORE serving: this is the untouched shell, so its <link>s are exactly
    // the ones Vite emitted at build time (entry preloads, index CSS, icon,
    // canonical, hreflang...). Anything else in the snapshot was injected at
    // runtime by the lazy chunks and must not ship.
    const allowedLinkHrefs = shellLinkHrefs(readFileSync(distIndex, 'utf8'));

    let preview = null;
    let browser = null;
    try {
        let url = null;
        for (const port of PORTS) {
            const child = startPreview(port);
            const candidate = `http://localhost:${port}/`;
            // 30s: a cold `npx` + OneDrive/CI filesystem can take >10s to boot vite.
            if (await waitForServer(candidate, 30_000)) {
                preview = child;
                url = candidate;
                break;
            }
            killTree(child); // port busy or failed to boot — try next
        }
        if (!url) {
            console.warn('[prerender] vite preview did not start on any port. Skipping.');
            return;
        }

        browser = await launchChromium();
        const context = await browser.newContext({
            viewport: { width: 1440, height: 900 },
            reducedMotion: 'reduce',
            // The language detector falls back to navigator.language: force es-ES
            // so the snapshot matches <html lang="es"> and the ES canonical.
            locale: 'es-ES',
            // Playwright defaults to light, so the inline theme script resolved
            // 'light' and the snapshot shipped <html data-theme="light"> — the
            // opposite of the brand default. No flash either way (the script
            // re-resolves before paint), but the committed artifact should say
            // what the site actually is.
            colorScheme: 'dark'
        });
        await context.route(BLOCKED_HOSTS, (route) => route.abort());
        const page = await context.newPage();
        await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });

        // First pass mounts the lazy sections (document height grows as chunks land).
        await scrollThrough(page);

        for (const selector of SECTION_SELECTORS) {
            await page.waitForSelector(selector, { state: 'attached', timeout: 30_000 });
        }

        // Second pass over the now-final height so every ScrollTrigger below the
        // first pass's max scroll has fired too.
        await scrollThrough(page);

        await page.evaluate(() => window.scrollTo(0, 0));
        // Settle: let any in-flight GSAP tween reach its final state before serializing.
        await page.waitForTimeout(1500);

        const removedLinks = await page.evaluate(
            ({ thirdPartySelector, allowedHrefs }) => {
                // Drop runtime-injected third-party script tags (Cal.com, Vercel
                // Analytics): baked into the snapshot they would load eagerly on every
                // visit AND get re-injected after hydration (double pageviews).
                document.querySelectorAll(thirdPartySelector).forEach((el) => el.remove());

                // Drop <link>s the runtime injected. Mounting the lazy sections makes
                // Vite's preload helper append a modulepreload (+ stylesheet) per chunk;
                // serialized into index.html they would force every lazy chunk to load
                // on every visit. An empty allowlist means the regex failed — strip
                // nothing rather than risk nuking the real ones.
                const removed = [];
                if (allowedHrefs.length > 0) {
                    const allowed = new Set(allowedHrefs);
                    document.querySelectorAll('link[href]').forEach((el) => {
                        const href = el.getAttribute('href');
                        if (!allowed.has(href)) {
                            removed.push(href);
                            el.remove();
                        }
                    });
                }

                // Belt and braces: no element may keep a residual inline opacity < 1
                // left by an animation — that would bake hidden content into the snapshot.
                document.querySelectorAll('[style]').forEach((el) => {
                    const opacity = parseFloat(el.style && el.style.opacity);
                    if (!Number.isNaN(opacity) && opacity < 1) {
                        el.style.removeProperty('opacity');
                        if (!el.getAttribute('style')) el.removeAttribute('style');
                    }
                });

                return removed;
            },
            { thirdPartySelector: THIRD_PARTY_SCRIPT_SELECTOR, allowedHrefs: allowedLinkHrefs }
        );
        if (removedLinks.length > 0) {
            console.log(`[prerender] stripped ${removedLinks.length} runtime-injected <link> tag(s) (lazy-chunk preloads)`);
        }

        const html = await page.evaluate(() => document.documentElement.outerHTML);
        // Atomic replace: write a temp file and rename it over dist/index.html.
        // A mid-write failure (e.g. disk full) must never ship a truncated
        // index.html — rename either fully succeeds or leaves the valid shell.
        writeFileSync(`${distIndex}.tmp`, `<!DOCTYPE html>\n${html}`);
        renameSync(`${distIndex}.tmp`, distIndex);
        console.log(`[prerender] dist/index.html snapshot written (${Math.round(html.length / 1024)} KB)`);
    } catch (err) {
        try {
            rmSync(`${distIndex}.tmp`, { force: true }); // never deploy a partial temp file
        } catch {
            /* best effort */
        }
        console.warn(`[prerender] skipped, dist/index.html left as SPA shell: ${err.message}`);
    } finally {
        if (browser) await browser.close().catch(() => {});
        killTree(preview);
    }
}

await main();
process.exit(0);
