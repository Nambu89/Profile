import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canonicalUrl, cleanText, dedupe, inWindow, isAboutAi, parseFeed } from './feeds.mjs';

const RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
	<title>Microsoft Foundry Blog</title>
	<atom:link href="https://example.com/feed" rel="self" type="application/rss+xml" />
	<item>
		<title><![CDATA[Nuevo modelo en Foundry &amp; agentes]]></title>
		<link>https://devblogs.microsoft.com/foundry/nuevo-modelo/?utm_source=rss</link>
		<pubDate>Tue, 24 Nov 2026 16:00:00 +0000</pubDate>
		<category><![CDATA[Models]]></category>
		<description><![CDATA[<p>Extracto corto.</p>]]></description>
		<content:encoded><![CDATA[<p>Texto <strong>completo</strong> del post.</p><script>alert(1)</script>]]></content:encoded>
	</item>
	<item>
		<title>Entrada sin fecha</title>
		<link>https://devblogs.microsoft.com/foundry/sin-fecha/</link>
	</item>
	<item>
		<title>Enlace malicioso</title>
		<link>javascript:alert(1)</link>
		<pubDate>Tue, 24 Nov 2026 16:00:00 +0000</pubDate>
	</item>
</channel>
</rss>`;

const ATOM = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
	<title>Blog</title>
	<entry>
		<title type="html">Gemini en el aula</title>
		<link rel="alternate" href="https://deepmind.google/blog/gemini-aula/" />
		<published>2026-11-23T16:59:00Z</published>
		<category term="Education" />
		<summary type="html">&lt;p&gt;Resumen &lt;b&gt;escapado&lt;/b&gt;&lt;/p&gt;</summary>
	</entry>
</feed>`;

test('parseFeed lee RSS: prefiere content:encoded, limpia HTML y quita parámetros raros solo al comparar', () => {
	const items = parseFeed(RSS);
	assert.equal(items.length, 1, 'descarta la entrada sin fecha y la de javascript:');
	const [item] = items;
	assert.equal(item.title, 'Nuevo modelo en Foundry & agentes');
	assert.equal(item.summary, 'Texto completo del post. alert(1)');
	assert.equal(item.date, '2026-11-24T16:00:00.000Z');
	assert.deepEqual(item.categories, ['Models']);
	assert.ok(!item.summary.includes('<'));
});

test('parseFeed lee Atom con link alternate, category term y HTML escapado', () => {
	const [item] = parseFeed(ATOM);
	assert.equal(item.url, 'https://deepmind.google/blog/gemini-aula/');
	assert.equal(item.summary, 'Resumen escapado');
	assert.deepEqual(item.categories, ['Education']);
});

test('cleanText recorta sin partir palabras', () => {
	const text = cleanText('palabra '.repeat(400), 100);
	assert.ok(text.length <= 101);
	assert.ok(text.endsWith('palabra…'));
});

test('isAboutAi detecta IA y deja fuera lo que no lo es', () => {
	const base = { categories: [], summary: '' };
	assert.equal(isAboutAi({ ...base, title: 'Azure OpenAI adds a new model' }), true);
	assert.equal(isAboutAi({ ...base, title: 'GitHub Copilot coding agent' }), true);
	assert.equal(isAboutAi({ ...base, title: 'Azure Storage price change' }), false);
	assert.equal(isAboutAi({ ...base, title: 'Said hello' }), false, 'no confunde palabras que contienen "ai"');
});

test('inWindow filtra por fechas ISO', () => {
	const items = [{ date: '2026-11-17T00:00:00.000Z' }, { date: '2026-11-20T00:00:00.000Z' }, { date: '2026-11-26T00:00:00.000Z' }];
	assert.equal(inWindow(items, '2026-11-18T00:00:00.000Z', '2026-11-25T00:00:00.000Z').length, 1);
});

test('dedupe quita la misma noticia por URL o por título', () => {
	const items = [
		{ title: 'Nuevo modelo', url: 'https://a.com/x/?utm_source=rss' },
		{ title: 'Otra cosa', url: 'https://a.com/x' },
		{ title: 'Nuevo  modelo!', url: 'https://b.com/y' },
		{ title: 'Distinta', url: 'https://b.com/z' },
	];
	assert.deepEqual(dedupe(items).map((i) => i.url), ['https://a.com/x/?utm_source=rss', 'https://b.com/z']);
});

test('canonicalUrl quita seguimiento, fragmento y barra final', () => {
	assert.equal(canonicalUrl('https://A.com/x/?utm_medium=a&id=3#top'), 'https://a.com/x/?id=3');
	assert.equal(canonicalUrl('no es url'), 'no es url');
});
