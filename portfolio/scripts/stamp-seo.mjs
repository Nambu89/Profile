#!/usr/bin/env node
/**
 * stamp-seo.mjs — prebuild step (runs after fetch-articles.mjs).
 * Reads src/data/articles.json + today's date and stamps:
 *   1. index.html   — Articles ItemList JSON-LD between the
 *                     ARTICLES-JSONLD:START/END markers + ProfilePage dateModified
 *   2. public/sitemap.xml — <lastmod>
 *   3. public/llms.txt    — "# Last updated:" line + regenerated "## Articles" section
 * Idempotent: re-running on the same day produces byte-identical files.
 * NEVER fails the build: any error -> console.warn + exit 0.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    buildArticlesJsonLd,
    replaceBetweenMarkers,
    buildLlmsArticlesSection,
    replaceMarkdownSection,
    upsertLastUpdated,
    stampSitemapLastmod,
    stampDateModified
} from './lib/stamp.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const START = '<!-- ARTICLES-JSONLD:START -->';
const END = '<!-- ARTICLES-JSONLD:END -->';

try {
    const articles = JSON.parse(readFileSync(resolve(ROOT, 'src/data/articles.json'), 'utf8'));
    if (!Array.isArray(articles) || articles.length === 0) {
        throw new Error('src/data/articles.json is empty or not an array');
    }
    const today = new Date().toISOString().slice(0, 10);

    const indexPath = resolve(ROOT, 'index.html');
    let html = readFileSync(indexPath, 'utf8');
    html = replaceBetweenMarkers(html, START, END, buildArticlesJsonLd(articles));
    html = stampDateModified(html, today);
    writeFileSync(indexPath, html);

    const sitemapPath = resolve(ROOT, 'public/sitemap.xml');
    writeFileSync(sitemapPath, stampSitemapLastmod(readFileSync(sitemapPath, 'utf8'), today));

    const llmsPath = resolve(ROOT, 'public/llms.txt');
    let llms = readFileSync(llmsPath, 'utf8');
    llms = replaceMarkdownSection(llms, '## Articles', buildLlmsArticlesSection(articles));
    llms = upsertLastUpdated(llms, today);
    writeFileSync(llmsPath, llms);

    console.log(`[stamp-seo] stamped index.html, sitemap.xml, llms.txt (${today}, ${articles.length} articles)`);
} catch (err) {
    console.warn(`[stamp-seo] skipped: ${err.message}`);
    process.exit(0);
}
