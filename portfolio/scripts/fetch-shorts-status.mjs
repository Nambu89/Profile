/**
 * fetch-shorts-status.mjs — ¿qué Shorts de src/data/shorts.ts son ya públicos?
 * Se ejecuta en el prebuild y cada hora desde .github/workflows/refresh-shorts.yml.
 * Pregunta a oEmbed de YouTube por cada id y guarda el resultado en
 * src/data/shorts-live.json, que es lo que decide qué se pinta en /videos.
 * Solo reescribe el JSON si cambia algún estado: así el workflow commitea (y
 * Cloudflare despliega) únicamente cuando un vídeo se publica o se retira.
 * Este script NUNCA rompe el build: ante cualquier error -> console.warn + exit 0.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { extractIds, oembedUrl, classify, mergeStatus } from './lib/shorts-status.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SHORTS_FILE = path.resolve(here, '../src/data/shorts.ts');
const OUT_FILE = path.resolve(here, '../src/data/shorts-live.json');

async function check(id) {
  try {
    const res = await fetch(oembedUrl(id), {
      signal: AbortSignal.timeout(10000),
      headers: { 'user-agent': 'fernandopradagorge.dev build (shorts status)' },
    });
    const status = classify(res.status);
    console.log(`[fetch-shorts-status] ${id}: HTTP ${res.status} -> ${status ?? 'desconocido'}`);
    return status;
  } catch (err) {
    console.warn(`[fetch-shorts-status] ${id}: sin respuesta (${err instanceof Error ? err.message : err})`);
    return null;
  }
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return {};
  }
}

async function main() {
  const ids = extractIds(await readFile(SHORTS_FILE, 'utf8'));
  const previous = await readJson(OUT_FILE);
  const checked = {};
  for (const id of ids) checked[id] = await check(id);

  const next = mergeStatus(previous, checked, ids);
  const text = JSON.stringify(next, null, 2) + '\n';
  if (text === JSON.stringify(previous, null, 2) + '\n') {
    console.log('[fetch-shorts-status] Sin cambios.');
    return;
  }
  await writeFile(OUT_FILE, text, 'utf8');
  console.log(`[fetch-shorts-status] Actualizado src/data/shorts-live.json (${Object.keys(next).length} vídeos)`);
}

main().catch((err) => {
  console.warn(`[fetch-shorts-status] Skipped, build continues: ${err instanceof Error ? err.message : err}`);
  process.exit(0);
});
