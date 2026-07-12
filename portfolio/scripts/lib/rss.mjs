/**
 * Minimal WordPress RSS 2.0 parser — zero dependencies.
 * Used by scripts/fetch-articles.mjs at build time.
 */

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

/** Strip HTML tags, decode entities and collapse whitespace. */
export function stripHtml(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

/** Map a raw RSS item to the Article shape used by src/data/articles.json. */
export function toArticle(item) {
  const parsed = new Date(item.pubDate);
  const date = Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
  const slug = item.link.replace(/\/+$/, '').split('/').pop() || item.link;
  const excerpt = stripHtml(item.description)
    .replace(/\s*\[…\]\s*$/, '…') // WordPress "[…]" truncation marker
    .replace(/\.…$/, '.'); // avoid ".…" when the excerpt already ends a sentence
  return {
    id: slug,
    title: stripHtml(item.title),
    url: item.link,
    date,
    tags: item.categories,
    excerpt,
  };
}
