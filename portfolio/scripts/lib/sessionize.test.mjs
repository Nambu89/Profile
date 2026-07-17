import { test } from 'node:test';
import assert from 'node:assert/strict';
import { excerpt, languageTag, isoDate, toTalk, toEvent, toTalksData } from './sessionize.mjs';

test('excerpt collapses the hard newlines Sessionize sends', () => {
    assert.equal(excerpt('  uno\n\ndos   tres\t'), 'uno dos tres');
});

test('excerpt cuts on a word boundary and marks the cut', () => {
    const out = excerpt('palabra '.repeat(60), 40);
    assert.ok(out.length <= 41, out);
    assert.ok(out.endsWith('…'));
    assert.ok(!out.includes('palab…'), 'no debe cortar a mitad de palabra');
});

test('excerpt leaves short text untouched', () => {
    assert.equal(excerpt('corto'), 'corto');
});

test('languageTag derives from languageCode when present', () => {
    assert.equal(languageTag({ languageCode: 'es-ES', language: 'Spanish / Castilian' }), 'ES');
});

test('languageTag falls back to the display name', () => {
    assert.equal(languageTag({ language: 'Spanish / Castilian' }), 'ES');
    assert.equal(languageTag({ language: 'English' }), 'EN');
});

test('languageTag survives a missing language', () => {
    assert.equal(languageTag({}), '');
});

test('isoDate keeps the date part of the zone-less timestamp', () => {
    assert.equal(isoDate('2025-11-14T00:00:00'), '2025-11-14');
});

test('isoDate returns empty on garbage', () => {
    assert.equal(isoDate('mañana'), '');
    assert.equal(isoDate(undefined), '');
});

test('toTalk maps a real session payload', () => {
    const talk = toTalk({
        id: 152039,
        title: '  De Agentes a Inteligencia  ',
        description: 'Una charla\nsobre agentes.',
        sessionUrl: 'https://sessionize.com/s/fernando-prada/de-agentes/152039',
        language: 'Spanish / Castilian'
    });
    assert.deepEqual(talk, {
        id: '152039',
        title: 'De Agentes a Inteligencia',
        url: 'https://sessionize.com/s/fernando-prada/de-agentes/152039',
        language: 'ES',
        excerpt: 'Una charla sobre agentes.'
    });
});

test('toTalk rejects a session without url or title', () => {
    assert.equal(toTalk({ id: 1, title: 'x' }), null);
    assert.equal(toTalk({ id: 1, sessionUrl: 'https://x' }), null);
});

test('toEvent maps a real event payload', () => {
    const ev = toEvent({
        id: 21296,
        name: 'NetCoreConf Madrid 2025',
        eventStartDate: '2025-11-14T00:00:00',
        eventEndDate: '2025-11-14T00:00:00',
        location: 'Pozuelo de Alarcón, Spain',
        website: 'https://netcoreconf.com/'
    });
    assert.deepEqual(ev, {
        id: '21296',
        name: 'NetCoreConf Madrid 2025',
        startDate: '2025-11-14',
        endDate: '2025-11-14',
        location: 'Pozuelo de Alarcón, Spain',
        website: 'https://netcoreconf.com/'
    });
});

test('toEvent falls back endDate to startDate', () => {
    const ev = toEvent({ id: 1, name: 'X', eventStartDate: '2026-03-01T00:00:00' });
    assert.equal(ev.endDate, '2026-03-01');
});

test('toEvent rejects an event without a date', () => {
    assert.equal(toEvent({ id: 1, name: 'X' }), null);
});

test('toTalksData dedupes by id and sorts events newest-first', () => {
    const data = toTalksData({
        sessions: [
            { id: 1, title: 'A', sessionUrl: 'https://a', language: 'English' },
            { id: 1, title: 'A dup', sessionUrl: 'https://a', language: 'English' },
            { id: 2, title: 'B', sessionUrl: 'https://b', language: 'English' }
        ],
        events: [
            { id: 10, name: 'Vieja', eventStartDate: '2024-01-01T00:00:00' },
            { id: 11, name: 'Nueva', eventStartDate: '2026-06-01T00:00:00' }
        ]
    });
    assert.deepEqual(data.talks.map((t) => t.id), ['1', '2']);
    assert.deepEqual(data.events.map((e) => e.name), ['Nueva', 'Vieja']);
});

test('toTalksData survives an empty or malformed payload', () => {
    assert.deepEqual(toTalksData({}), { talks: [], events: [] });
    assert.deepEqual(toTalksData(null), { talks: [], events: [] });
    // Una entrada rota no debe llevarse por delante a las buenas
    const data = toTalksData({ sessions: [{ id: 1 }, { id: 2, title: 'B', sessionUrl: 'https://b' }] });
    assert.deepEqual(data.talks.map((t) => t.id), ['2']);
});
