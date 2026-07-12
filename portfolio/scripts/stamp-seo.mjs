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
 *
 * Strict read-all -> compute-all -> write-all: every input is read (and every
 * output computed in memory via the pure helpers below) before any file is
 * written. A late failure (e.g. a missing sitemap.xml) can therefore never
 * leave the three SEO artifacts half-stamped — either all three are written
 * with consistent data, or none are.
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
    // ---- READ ALL ----
    const articles = JSON.parse(readFileSync(resolve(ROOT, 'src/data/articles.json'), 'utf8'));
    if (!Array.isArray(articles) || articles.length === 0) {
        throw new Error('src/data/articles.json is empty or not an array');
    }
    const today = new Date().toISOString().slice(0, 10);

    const indexPath = resolve(ROOT, 'index.html');
    const indexSrc = readFileSync(indexPath, 'utf8');

    const sitemapPath = resolve(ROOT, 'public/sitemap.xml');
    const sitemapSrc = readFileSync(sitemapPath, 'utf8');

    const llmsPath = resolve(ROOT, 'public/llms.txt');
    const llmsSrc = readFileSync(llmsPath, 'utf8');

    // ---- COMPUTE ALL ----
    let html = replaceBetweenMarkers(indexSrc, START, END, buildArticlesJsonLd(articles));
    html = stampDateModified(html, today);

    const sitemap = stampSitemapLastmod(sitemapSrc, today);

    let llms = replaceMarkdownSection(llmsSrc, '## Articles', buildLlmsArticlesSection(articles));
    llms = upsertLastUpdated(llms, today);

    // ---- WRITE ALL ----
    writeFileSync(indexPath, html);
    writeFileSync(sitemapPath, sitemap);
    writeFileSync(llmsPath, llms);

    console.log(`[stamp-seo] stamped index.html, sitemap.xml, llms.txt (${today}, ${articles.length} articles)`);
} catch (err) {
    console.warn(`[stamp-seo] skipped: ${err.message}`);
    process.exit(0);
}
