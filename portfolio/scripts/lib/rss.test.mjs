import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRss, toArticle, stripHtml } from './rss.mjs';

const FIXTURE = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>MSTechGeeks</title>
  <link>https://mstechgeeks.com</link>
  <item>
    <title><![CDATA[TOON vs JSON: cómo reducir costes y ahorrar tokens en tus LLMs]]></title>
    <link>https://mstechgeeks.com/toon-vs-json-ahorrar-tokens-llms/</link>
    <dc:creator><![CDATA[nambu89]]></dc:creator>
    <pubDate>Wed, 19 Nov 2025 08:30:00 +0000</pubDate>
    <category><![CDATA[AI]]></category>
    <category><![CDATA[LLMs]]></category>
    <category><![CDATA[Optimización]]></category>
    <guid isPermaLink="false">https://mstechgeeks.com/?p=1234</guid>
    <description><![CDATA[<p>Comparativa pr&#225;ctica entre <strong>TOON</strong> y JSON para reducir costes. [&#8230;]</p>]]></description>
  </item>
  <item>
    <title>Art&#237;culo de otro autor</title>
    <link>https://mstechgeeks.com/articulo-de-otro-autor/</link>
    <dc:creator><![CDATA[otroautor]]></dc:creator>
    <pubDate>Mon, 01 Dec 2025 10:00:00 +0000</pubDate>
    <category><![CDATA[Windows]]></category>
    <description><![CDATA[<p>Contenido de otro autor.</p>]]></description>
  </item>
</channel>
</rss>`;

test('parseRss extracts every <item> block', () => {
  assert.equal(parseRss(FIXTURE).length, 2);
});

test('parseRss unwraps CDATA and keeps accents', () => {
  const [first, second] = parseRss(FIXTURE);
  assert.equal(first.title, 'TOON vs JSON: cómo reducir costes y ahorrar tokens en tus LLMs');
  assert.equal(first.link, 'https://mstechgeeks.com/toon-vs-json-ahorrar-tokens-llms/');
  assert.equal(first.creator, 'nambu89');
  assert.deepEqual(first.categories, ['AI', 'LLMs', 'Optimización']);
  assert.equal(second.creator, 'otroautor');
});

test('stripHtml removes tags and decodes numeric entities', () => {
  assert.equal(stripHtml('<p>pr&#225;ctica <strong>real</strong></p>'), 'práctica real');
});

test('toArticle maps raw item to Article shape', () => {
  const article = toArticle(parseRss(FIXTURE)[0]);
  assert.deepEqual(article, {
    id: 'toon-vs-json-ahorrar-tokens-llms',
    title: 'TOON vs JSON: cómo reducir costes y ahorrar tokens en tus LLMs',
    url: 'https://mstechgeeks.com/toon-vs-json-ahorrar-tokens-llms/',
    date: '2025-11-19',
    tags: ['AI', 'LLMs', 'Optimización'],
    excerpt: 'Comparativa práctica entre TOON y JSON para reducir costes.',
  });
});

test('toArticle strips the WordPress footer sentence from the excerpt', () => {
  const article = toArticle({
    title: 'Mi Título',
    link: 'https://mstechgeeks.com/mi-titulo/',
    creator: 'nambu89',
    pubDate: 'Wed, 08 Apr 2026 08:00:00 +0000',
    categories: ['AI'],
    description:
      '<p>Contenido real de prueba. [&#8230;]</p>\n<p>La entrada <a href="x">Mi Título</a> se publicó primero en <a href="y">MSTech Geeks</a>.</p>',
  });
  assert.equal(article.excerpt, 'Contenido real de prueba.');
  assert.ok(!article.excerpt.includes('se publicó primero en'));
  assert.ok(!article.excerpt.includes('Mi Título'));
});

test('toArticle preserves real prose containing "La entrada" and strips only the trailing footer', () => {
  const article = toArticle({
    title: 'Mi Articulo Real',
    link: 'https://mstechgeeks.com/mi-articulo-real/',
    creator: 'nambu89',
    pubDate: 'Wed, 08 Apr 2026 08:00:00 +0000',
    categories: ['Seguridad'],
    description:
      '<p>La entrada de credenciales robadas fue el vector inicial. Resto del analisis del incidente.</p>\n<p>La entrada <a href="x">Mi Articulo Real</a> se publicó primero en <a href="y">MSTech Geeks</a>.</p>',
  });
  assert.equal(
    article.excerpt,
    'La entrada de credenciales robadas fue el vector inicial. Resto del analisis del incidente.'
  );
  assert.ok(!article.excerpt.includes('se publicó primero en'));
  assert.ok(!article.excerpt.includes('Mi Articulo Real'));
});

test('stripHtml removes markup revealed by entity decoding (no <script> survives)', () => {
  const result = stripHtml('&lt;script&gt;alert(1)&lt;/script&gt; hola');
  assert.ok(!result.includes('<script'), `expected no <script in: ${result}`);
  assert.equal(result, 'alert(1) hola');
});
