/**
 * Pure helpers for scripts/stamp-seo.mjs. No I/O here — everything is
 * unit-tested with `node --test scripts/lib/stamp.test.mjs`.
 * All functions are idempotent: applying them twice yields the same output.
 */

/** Dominio canónico de producción. Única fuente de verdad del build.
 *  fernandoprada.com es OTRO hosting (nginx), no este proyecto. */
export const SITE_ORIGIN = 'https://fernandopradagorge.dev';
export const PERSON_ID = `${SITE_ORIGIN}/#fernando-prada`;
export const AUTHOR_PAGE_URL = 'https://mstechgeeks.com/author/nambu89/';

/**
 * Build the <script type="application/ld+json"> ItemList block for the
 * given articles (schema.org ItemList of ListItem > Article).
 *
 * Security: `<` and `>` are emitted as JSON Unicode escapes (u003c/u003e)
 * in the serialized JSON (a lossless escape — JSON.parse restores them) so
 * a `</script>` smuggled into a feed title/excerpt can never terminate the
 * script block.
 * JSON structural characters never include angle brackets, so the global
 * replace only ever touches string values.
 */
export function buildArticlesJsonLd(articles) {
    const data = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Articles by Fernando Prada',
        itemListElement: articles.map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
                '@type': 'Article',
                headline: a.title,
                url: a.url,
                datePublished: a.date,
                inLanguage: 'es',
                author: { '@id': PERSON_ID }
            }
        }))
    };
    const json = JSON.stringify(data, null, 2)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e');
    return `<script type="application/ld+json">\n${json}\n</script>`;
}

/**
 * Replace everything between startMarker and endMarker (markers kept).
 * Returns the input unchanged if either marker is missing.
 */
export function replaceBetweenMarkers(text, startMarker, endMarker, content) {
    const startIdx = text.indexOf(startMarker);
    const endIdx = text.indexOf(endMarker);
    if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return text;
    return (
        text.slice(0, startIdx + startMarker.length) +
        '\n' + content + '\n    ' +
        text.slice(endIdx)
    );
}

/** Markdown "## Articles" section: author page intro + one line per article. */
export function buildLlmsArticlesSection(articles) {
    const lines = articles.map((a) => `- [${a.title}](${a.url}) (${a.date}): ${a.excerpt}`);
    return [
        '## Articles',
        '',
        `Technical articles in Spanish published on [MSTechGeeks](${AUTHOR_PAGE_URL}):`,
        '',
        ...lines
    ].join('\n');
}

/**
 * Replace the markdown section that starts at `heading` (up to the next
 * "## " heading or EOF). If absent, insert it before "## Certifications",
 * or append at the end if that anchor is missing too.
 */
export function replaceMarkdownSection(md, heading, section) {
    const lines = md.split('\n');
    const start = lines.findIndex((l) => l.trim() === heading);
    if (start === -1) {
        const anchor = lines.findIndex((l) => l.trim() === '## Certifications');
        if (anchor === -1) return md.trimEnd() + '\n\n' + section + '\n';
        lines.splice(anchor, 0, ...section.split('\n'), '');
        return lines.join('\n');
    }
    let end = start + 1;
    while (end < lines.length && !lines[end].startsWith('## ')) end++;
    lines.splice(start, end - start, ...section.split('\n'), '');
    return lines.join('\n');
}

/** Replace the "# Last updated: yyyy-mm-dd" line, or append it at EOF. */
export function upsertLastUpdated(md, isoDate) {
    const line = `# Last updated: ${isoDate}`;
    const re = /^# Last updated: \d{4}-\d{2}-\d{2}$/m;
    if (re.test(md)) return md.replace(re, line);
    return md.trimEnd() + '\n\n' + line + '\n';
}

/** Stamp every <lastmod> in the sitemap with isoDate. */
export function stampSitemapLastmod(xml, isoDate) {
    return xml.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${isoDate}</lastmod>`);
}

/** Stamp the (single) "dateModified" value in index.html JSON-LD. */
export function stampDateModified(html, isoDate) {
    return html.replace(/"dateModified":\s*"[^"]*"/, `"dateModified": "${isoDate}"`);
}
