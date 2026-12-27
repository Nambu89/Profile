/**
 * fetch-talks.mjs — build-time snapshot of conference talks (prebuild hook).
 * Fetches Sessionize's Simple JSON API (native fetch, no deps) and REPLACES
 * src/data/talks.json only when the fetch yields >= 1 talk. Otherwise the
 * committed snapshot is kept.
 * This script must NEVER fail the build: any error -> console.warn + exit 0.
 *
 * Why fetch at build instead of using Sessionize's <script> embed:
 * - The CSP in public/_headers only allows scripts from 'self', cal.com;
 *   a sessionize.com script would be blocked outright.
 * - Even allowed, prerender.mjs blocks and strips third-party scripts from the
 *   snapshot on purpose, so crawlers and LLMs would see an empty hole where the
 *   talks are — the exact opposite of the point.
 * - This way the markup is ours, prerendered, and survives Sessionize being down.
 *
 * The URL is a "secret URL" in Sessionize's words: no auth, obscurity only. It
 * lives here because this repo is PRIVATE and the payload is a subset of the
 * public speaker profile (Sessionize says so itself). It never reaches the
 * client bundle — this runs at build. If the repo ever goes public, move it to
 * SESSIONIZE_URL in the Cloudflare build variables (the env override below already supports that) and
 * reset the URL in Sessionize.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { toTalksData } from './lib/sessionize.mjs';
import { safeHttpUrl } from './lib/safe-url.mjs';

const API_URL =
    process.env.SESSIONIZE_URL || 'https://sessionize.com/api/speaker/json/af7g9dkv9a';
const SPEAKER_PROFILE_URL = 'https://sessionize.com/fernando-prada';
const OUT_FILE = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../src/data/talks.json'
);

async function readSnapshot() {
    try {
        return JSON.parse(await readFile(OUT_FILE, 'utf8'));
    } catch {
        return { talks: [], events: [], profileUrl: SPEAKER_PROFILE_URL };
    }
}

async function main() {
    const res = await fetch(API_URL, {
        signal: AbortSignal.timeout(15000),
        headers: { 'user-agent': 'fernandopradagorge.dev build (talks snapshot)' }
    });
    if (!res.ok) throw new Error(`Sessionize responded ${res.status}`);

    const payload = await res.json();
    const { talks, events } = toTalksData(payload);

    // Observability: a silent shape change upstream (200 OK but nothing parses)
    // must be visible in build logs instead of quietly emptying the section.
    console.log(
        `[fetch-talks] Sessionize: ${payload?.sessions?.length ?? 0} sessions / ` +
        `${payload?.events?.length ?? 0} events in payload, ${talks.length} talks / ${events.length} events kept`
    );

    if (talks.length === 0) {
        console.warn('[fetch-talks] Payload yielded 0 talks — keeping existing snapshot.');
        return;
    }

    const previous = await readSnapshot();
    const data = {
        talks,
        events,
        profileUrl: safeHttpUrl(payload?.speaker?.speakerProfileUrl) || safeHttpUrl(previous.profileUrl) || SPEAKER_PROFILE_URL
    };

    await writeFile(OUT_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
    console.log(`[fetch-talks] Wrote ${talks.length} talks and ${events.length} events to src/data/talks.json`);
}

main().catch((err) => {
    console.warn(`[fetch-talks] Skipped, build continues: ${err instanceof Error ? err.message : err}`);
    process.exit(0);
});
