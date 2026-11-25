/**
 * Pure helpers for scripts/fetch-talks.mjs. No I/O here — everything is
 * unit-tested with `node --test scripts/lib/sessionize.test.mjs`.
 *
 * Shape of Sessionize's Simple JSON API (/api/speaker/json/{id}):
 *   { speaker: {...}, sessions: [{id,title,description,sessionUrl,language,languageCode}],
 *     events:   [{id,name,eventStartDate,eventEndDate,location,website}] }
 *
 * Two things the API does NOT give, and that shape the whole design:
 * 1. Sessions carry no date and no link to an event, so talks and events stay
 *    SEPARATE lists. Claiming "gave X at Y on Z" would mean hardcoding a map.
 * 2. `events` only lists CONFIRMED engagements. Talks merely submitted to a
 *    call for papers never appear — which is correct: "I submitted a proposal"
 *    is not "I am speaking at". Never work around this.
 */

import { safeHttpUrl } from './safe-url.mjs';

/** Collapse whitespace and trim. Sessionize descriptions carry hard newlines. */
function clean(text) {
    return String(text ?? '').replace(/\s+/g, ' ').trim();
}

/** First `max` characters, cut on a word boundary, with an ellipsis if cut. */
export function excerpt(text, max = 240) {
    const t = clean(text);
    if (t.length <= max) return t;
    const cut = t.slice(0, max);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…';
}

/**
 * 'Spanish / Castilian' -> 'ES'. Sessionize sends a display name, and its
 * languageCode is not always present, so derive from whichever exists.
 */
export function languageTag(session) {
    const code = String(session?.languageCode ?? '').trim();
    if (code) return code.slice(0, 2).toUpperCase();
    const name = String(session?.language ?? '').toLowerCase();
    if (name.startsWith('spanish') || name.startsWith('castilian')) return 'ES';
    if (name.startsWith('english')) return 'EN';
    return name ? name.slice(0, 2).toUpperCase() : '';
}

/** Sessionize sends '2025-11-14T00:00:00' (no zone). Keep the date part only. */
export function isoDate(value) {
    const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(value ?? ''));
    return m ? m[1] : '';
}

/** Raw API session -> Talk. Returns null when a required field is missing. */
export function toTalk(session) {
    const id = String(session?.id ?? '').trim();
    const title = clean(session?.title);
    const url = safeHttpUrl(clean(session?.sessionUrl));
    if (!id || !title || !url) return null;
    return {
        id,
        title,
        url,
        language: languageTag(session),
        excerpt: excerpt(session?.description)
    };
}

/** Raw API event -> SpeakingEvent. Returns null when a required field is missing. */
export function toEvent(event) {
    const id = String(event?.id ?? '').trim();
    const name = clean(event?.name);
    const startDate = isoDate(event?.eventStartDate);
    if (!id || !name || !startDate) return null;
    return {
        id,
        name,
        startDate,
        endDate: isoDate(event?.eventEndDate) || startDate,
        location: clean(event?.location),
        website: safeHttpUrl(clean(event?.website))
    };
}

/**
 * Whole payload -> { talks, events }, both sorted newest-first
 * (events by date; talks keep the API order, which is newest-first already).
 * Deduped by id: the API has repeated a session across pages before.
 */
export function toTalksData(payload) {
    const talks = [];
    const seenTalks = new Set();
    for (const raw of payload?.sessions ?? []) {
        const talk = toTalk(raw);
        if (talk && !seenTalks.has(talk.id)) {
            seenTalks.add(talk.id);
            talks.push(talk);
        }
    }

    const events = [];
    const seenEvents = new Set();
    for (const raw of payload?.events ?? []) {
        const ev = toEvent(raw);
        if (ev && !seenEvents.has(ev.id)) {
            seenEvents.add(ev.id);
            events.push(ev);
        }
    }
    events.sort((a, b) => b.startDate.localeCompare(a.startDate));

    return { talks, events };
}
