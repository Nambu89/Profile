/**
 * Unit tests for scripts/lib/stamp.mjs (pure functions, no I/O).
 * Run: node --test scripts/lib/stamp.test.mjs  (from portfolio/)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    buildArticlesJsonLd,
    replaceBetweenMarkers,
    buildLlmsArticlesSection,
    replaceMarkdownSection,
    upsertLastUpdated,
    stampSitemapLastmod,
    stampDateModified
} from './stamp.mjs';

const articles = [
    { id: 'a1', title: 'First "quoted" article', url: 'https://mstechgeeks.com/a1/', date: '2026-04-08', tags: ['AI'], excerpt: 'Excerpt one.' },
    { id: 'a2', title: 'Second article', url: 'https://mstechgeeks.com/a2/', date: '2025-12-01', tags: ['A2A'], excerpt: 'Excerpt two.' }
];

const START = '<!-- ARTICLES-JSONLD:START -->';
const END = '<!-- ARTICLES-JSONLD:END -->';

test('buildArticlesJsonLd wraps a parseable ItemList in a script tag', () => {
    const out = buildArticlesJsonLd(articles);
    assert.ok(out.startsWith('<script type="application/ld+json">'));
    assert.ok(out.endsWith('</script>'));
    const json = JSON.parse(out.slice(out.indexOf('>') + 1, out.lastIndexOf('<')));
    assert.equal(json['@context'], 'https://schema.org');
    assert.equal(json['@type'], 'ItemList');
    assert.equal(json.itemListElement.length, 2);
    const first = json.itemListElement[0];
    assert.equal(first['@type'], 'ListItem');
    assert.equal(first.position, 1);
    assert.equal(first.item['@type'], 'Article');
    assert.equal(first.item.headline, 'First "quoted" article');
    assert.equal(first.item.url, 'https://mstechgeeks.com/a1/');
    assert.equal(first.item.datePublished, '2026-04-08');
    assert.equal(first.item.inLanguage, 'es');
    assert.equal(first.item.author['@id'], 'https://fernandopradagorge.dev/#fernando-prada');
});

test('buildArticlesJsonLd neutralizes </script> smuggled in titles or excerpts', () => {
    const malicious = [{
        id: 'x1',
        title: 'Evil </script><script>alert(1)</script> title',
        url: 'https://mstechgeeks.com/x1/',
        date: '2026-01-01',
        tags: [],
        excerpt: 'Sneaky </script> excerpt.'
    }];
    const out = buildArticlesJsonLd(malicious);
    // The FIRST literal `</script>` must be the block's own closing tag —
    // nothing inside the JSON payload may terminate the script block early.
    assert.equal(out.indexOf('</script>'), out.length - '</script>'.length);
    // No raw angle brackets survive inside the serialized JSON payload.
    const payload = out.slice(out.indexOf('>') + 1, out.lastIndexOf('<'));
    assert.ok(!payload.includes('<'));
    assert.ok(!payload.includes('>'));
    // Escaping is lossless: JSON.parse recovers the original headline.
    const json = JSON.parse(payload);
    assert.equal(json.itemListElement[0].item.headline, 'Evil </script><script>alert(1)</script> title');
});

test('replaceBetweenMarkers replaces content, keeps markers, is idempotent', () => {
    const html = `<head>\n    ${START}\n    old\n    ${END}\n</head>`;
    const once = replaceBetweenMarkers(html, START, END, 'NEW');
    assert.ok(once.includes('NEW'));
    assert.ok(!once.includes('old'));
    assert.ok(once.includes(START) && once.includes(END));
    assert.equal(replaceBetweenMarkers(once, START, END, 'NEW'), once);
});

test('replaceBetweenMarkers returns input unchanged when markers are missing', () => {
    assert.equal(replaceBetweenMarkers('<head></head>', START, END, 'NEW'), '<head></head>');
});

test('buildLlmsArticlesSection lists author page and one line per article', () => {
    const out = buildLlmsArticlesSection(articles);
    assert.ok(out.startsWith('## Articles'));
    assert.ok(out.includes('https://mstechgeeks.com/author/nambu89/'));
    assert.equal(out.split('\n').filter((l) => l.startsWith('- [')).length, 2);
    assert.ok(out.includes('(2026-04-08): Excerpt one.'));
});

test('replaceMarkdownSection replaces an existing section idempotently', () => {
    const md = '# T\n\n## Articles\n\n- old line\n\n## Certifications\n\n- cert\n';
    const section = '## Articles\n\n- new line';
    const once = replaceMarkdownSection(md, '## Articles', section);
    assert.ok(once.includes('- new line'));
    assert.ok(!once.includes('- old line'));
    assert.ok(once.includes('## Certifications'));
    assert.equal(replaceMarkdownSection(once, '## Articles', section), once);
});

test('replaceMarkdownSection inserts before ## Certifications when missing', () => {
    const md = '# T\n\n## Certifications\n\n- cert\n';
    const out = replaceMarkdownSection(md, '## Articles', '## Articles\n\n- new line');
    assert.ok(out.indexOf('## Articles') !== -1);
    assert.ok(out.indexOf('## Articles') < out.indexOf('## Certifications'));
});

test('upsertLastUpdated appends when absent and replaces when present', () => {
    const appended = upsertLastUpdated('# T\n', '2026-07-11');
    assert.ok(appended.includes('# Last updated: 2026-07-11'));
    const replaced = upsertLastUpdated(appended, '2026-07-12');
    assert.ok(replaced.includes('# Last updated: 2026-07-12'));
    assert.ok(!replaced.includes('2026-07-11'));
});

test('stampSitemapLastmod stamps every lastmod tag', () => {
    const xml = '<url><lastmod>2020-01-01</lastmod></url><url><lastmod>2021-01-01</lastmod></url>';
    const out = stampSitemapLastmod(xml, '2026-07-11');
    assert.equal((out.match(/<lastmod>2026-07-11<\/lastmod>/g) || []).length, 2);
});

test('stampDateModified stamps dateModified and leaves dateCreated alone', () => {
    const html = '"dateCreated": "2025-01-01",\n          "dateModified": "2026-03-09",';
    const out = stampDateModified(html, '2026-07-11');
    assert.ok(out.includes('"dateModified": "2026-07-11"'));
    assert.ok(out.includes('"dateCreated": "2025-01-01"'));
});
