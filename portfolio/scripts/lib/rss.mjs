/**
 * Minimal WordPress RSS 2.0 parser — zero dependencies.
 * Used by scripts/fetch-articles.mjs at build time.
 */

import { safeHttpUrl } from './safe-url.mjs';

function decodeEntities(text) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&hellip;/g, '…')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/g, '&');
}

function unwrapCdata(text) {
  const match = text.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
  return match ? match[1] : text;
}

function tagContent(block, tag) {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return match ? unwrapCdata(match[1].trim()).trim() : '';
}

function tagContentAll(block, tag) {
  const results = [];
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'g');
  let match;
  while ((match = re.exec(block)) !== null) {
    results.push(unwrapCdata(match[1].trim()).trim());
  }
  return results;
}

/** Parse an RSS 2.0 feed into raw item objects (strings as found in the XML). */
export function parseRss(xml) {
  const items = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = re.exec(xml)) !== null) {
    const block = match[1];
    items.push({
      title: tagContent(block, 'title'),
      link: tagContent(block, 'link'),
      creator: tagContent(block, 'dc:creator'),
      pubDate: tagContent(block, 'pubDate'),
      categories: tagContentAll(block, 'category'),
      description: tagContent(block, 'description'),
    });
  }
  return items;
}

/**
 * Strip HTML tags, decode entities and collapse whitespace.
 * Tags are stripped again AFTER decoding so entity-encoded markup
 * (e.g. `&lt;script&gt;`) cannot survive into the output — excerpts end up
 * inside JSON-LD <script> blocks, where a literal `</script>` would break out.
 */
export function stripHtml(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Map a raw RSS item to the Article shape used by src/data/articles.json. */
export function toArticle(item) {
  const parsed = new Date(item.pubDate);
  const date = Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
  const slug = item.link.replace(/\/+$/, '').split('/').pop() || item.link;
  let excerpt = stripHtml(item.description);
  // WordPress footer boilerplate ("La entrada <título> se publicó primero en <blog>.").
  // "La entrada" is ordinary Spanish prose, so anchor on its LAST occurrence and
  // require the fixed trailing blog name — earlier genuine "La entrada …" survives.
  const footerStart = excerpt.lastIndexOf('La entrada ');
  if (footerStart !== -1 && /se publicó primero en MSTech Geeks\s*\.?\s*$/u.test(excerpt.slice(footerStart))) {
    excerpt = excerpt.slice(0, footerStart);
  }
  excerpt = excerpt
    .replace(/\s*\[…\]\s*$/, '…') // WordPress "[…]" truncation marker
    .replace(/\.…$/, '.') // avoid ".…" when the excerpt already ends a sentence
    .trim();
  return {
    id: slug,
    title: stripHtml(item.title),
    url: safeHttpUrl(item.link),
    date,
    tags: item.categories,
    excerpt,
  };
}
