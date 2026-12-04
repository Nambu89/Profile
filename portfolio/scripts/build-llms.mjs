#!/usr/bin/env node
/**
 * build-llms.mjs — prebuild step, runs after fetch-articles / fetch-talks /
 * guard-i18n so the data it reads is already fresh and ES/EN cases are
 * already known to be in parity.
 *
 * Regenerates public/llms.txt from the real fichas under
 * src/content/cases/{es,en}/*.mdx (parsed on disk, since this plain Node
 * script has no access to astro:content), plus src/data/articles.json and
 * src/data/talks.json.
 *
 * Written into public/, not dist/: `astro build` copies public/ verbatim
 * into dist/, so this keeps llms.txt live in `astro dev` too (dist/ only
 * exists after a build), and keeps scripts/lib/domain.test.mjs — which reads
 * public/llms.txt directly — checking the real, current file instead of a
 * stale leftover. See task-18-report.md for the full reasoning.
 *
 * All logic that turns data into text lives in scripts/lib/llms.mjs and is
 * unit-tested there; this file only touches disk.
 *
 * NEVER fails the build: any error -> console.warn + exit 0, same contract
 * as fetch-articles.mjs, fetch-talks.mjs and stamp-seo.mjs.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCaseFrontmatter, buildLlmsTxt } from './lib/llms.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CASES_DIR = resolve(ROOT, 'src/content/cases');

async function readCases(lang) {
  const dir = join(CASES_DIR, lang);
  const files = (await readdir(dir)).filter((f) => f.endsWith('.mdx'));
  const entries = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(join(dir, file), 'utf8');
      const { data } = parseCaseFrontmatter(raw);
      return { slug: file.replace(/\.mdx$/, ''), data };
    })
  );
  return entries.sort((a, b) => a.data.order - b.data.order);
}

/** Missing or malformed source (dead fetch, empty file) -> fallback, never throw. */
async function readJsonSafe(path, fallback) {
  try {
    const parsed = JSON.parse(await readFile(path, 'utf8'));
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

async function main() {
  const [esCases, enCases] = await Promise.all([readCases('es'), readCases('en')]);
  if (esCases.length === 0) {
    throw new Error('No case fichas found under src/content/cases/es');
  }
  const enBySlug = new Map(enCases.map((c) => [c.slug, c.data]));

  // llms.txt is written in English (matches the rest of the file): prefer
  // the English ficha's copy, fall back to Spanish if a translation is
  // somehow missing (guard-i18n.mjs already runs earlier in prebuild and
  // would have failed the build on that, so this is a belt-and-braces path).
  const cases = esCases.map(({ slug, data }) => {
    const en = enBySlug.get(slug);
    return {
      slug,
      order: data.order,
      title: en?.title ?? data.title,
      sector: en?.sector ?? data.sector,
      description: en?.description ?? data.description,
    };
  });

  const articlesRaw = await readJsonSafe(resolve(ROOT, 'src/data/articles.json'), []);
  const articles = Array.isArray(articlesRaw) ? articlesRaw : [];

  const talksData = await readJsonSafe(resolve(ROOT, 'src/data/talks.json'), {});
  const { talks = [], events: allEvents = [], profileUrl = '' } = talksData ?? {};
  // Mismo filtro que /charlas: fuera los eventos marcados `hidden` en talkEvents.ts
  // (Node >= 22.18 importa .ts sin flags). Si falla, se listan todos.
  let events = allEvents;
  try {
    const { visibleEvents } = await import('../src/data/talkEvents.ts');
    events = visibleEvents(allEvents);
  } catch (err) {
    console.warn(`[build-llms] talkEvents.ts no cargó, sin filtrar eventos: ${err instanceof Error ? err.message : err}`);
  }

  const updatedIso = new Date().toISOString().slice(0, 10);

  const llms = buildLlmsTxt({ cases, articles, talks, events, profileUrl, updatedIso });

  const outPath = resolve(ROOT, 'public/llms.txt');
  await writeFile(outPath, llms, 'utf8');

  console.log(
    `[build-llms] wrote public/llms.txt ` +
    `(${cases.length} cases, ${articles.length} articles, ${talks.length} talks, ${events.length} events)`
  );
}

main().catch((err) => {
  console.warn(`[build-llms] skipped: ${err instanceof Error ? err.message : err}`);
  process.exit(0);
});
