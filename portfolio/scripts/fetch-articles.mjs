/**
 * fetch-articles.mjs — build-time snapshot of blog articles (prebuild hook).
 * Fetches https://mstechgeeks.com/feed/ (WordPress RSS 2.0, native fetch, no deps),
 * filters items by author, and REPLACES src/data/articles.json only when the
 * fetch yields >= 1 article. Otherwise the committed snapshot is kept.
 * This script must NEVER fail the build: any error -> console.warn + exit 0.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parseRss, toArticle } from './lib/rss.mjs';

const FEED_URL = 'https://mstechgeeks.com/feed/';
const AUTHOR_PATTERN = /nambu89|fernando\s+prada/i;
const MAX_PAGES = 5; // safety cap for ?paged=N pagination
const WP_PAGE_SIZE = 10; // WordPress default items per feed page
const OUT_FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../src/data/articles.json'
);

const normalizeUrl = (url) => url.replace(/\/+$/, '');

async function fetchFeedPage(page) {
  const url = page === 1 ? FEED_URL : `${FEED_URL}?paged=${page}`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    headers: { 'user-agent': 'fernandopradagorge.dev build (articles snapshot)' },
  });
  if (!res.ok) return null; // WordPress returns 404 past the last page
  return res.text();
}

async function readSnapshot() {
  try {
    return JSON.parse(await readFile(OUT_FILE, 'utf8'));
  } catch {
    return [];
  }
}

/**
 * Author filter: use dc:creator when the feed provides it; otherwise fall back
 * to keeping items whose URL is already in the committed snapshot (known author URLs).
 */
function isByAuthor(item, knownUrls) {
  if (item.creator) return AUTHOR_PATTERN.test(item.creator);
  return knownUrls.has(normalizeUrl(item.link));
}

async function main() {
  const snapshot = await readSnapshot();
  const knownUrls = new Set(snapshot.map((a) => normalizeUrl(a.url)));

  const items = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const xml = await fetchFeedPage(page);
    if (!xml) break;
    const pageItems = parseRss(xml);
    if (pageItems.length === 0) break;
    items.push(...pageItems);
    if (pageItems.length < WP_PAGE_SIZE) break; // short page = last page
  }

  const byId = new Map();
  for (const item of items) {
    if (!isByAuthor(item, knownUrls)) continue;
    const article = toArticle(item);
    if (article.id && article.title && article.url && article.date) {
      byId.set(article.id, article);
    }
  }
  const articles = [...byId.values()].sort((a, b) => b.date.localeCompare(a.date));

  // Observability: a silent over-filter (feed has items but the author filter
  // discards them all) must be visible in build logs.
  console.log(
    `[fetch-articles] RSS: ${items.length} items in feed, ${articles.length} kept after author filter`
  );

  if (articles.length === 0) {
    console.warn('[fetch-articles] Feed yielded 0 author articles — keeping existing snapshot.');
    return;
  }

  await writeFile(OUT_FILE, JSON.stringify(articles, null, 2) + '\n', 'utf8');
  console.log(`[fetch-articles] Wrote ${articles.length} articles to src/data/articles.json`);
}

main().catch((err) => {
  console.warn(`[fetch-articles] Skipped, build continues: ${err instanceof Error ? err.message : err}`);
  process.exit(0);
});
