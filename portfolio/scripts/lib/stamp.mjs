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
 * Serialize a JSON-LD node into a <script> block.
 *
 * Security: `<` and `>` are emitted as JSON Unicode escapes (u003c/u003e)
 * in the serialized JSON (a lossless escape — JSON.parse restores them) so
 * a `</script>` smuggled into a feed title/excerpt can never terminate the
 * script block.
 * JSON structural characters never include angle brackets, so the global
 * replace only ever touches string values.
 */
function toJsonLdScript(data) {
    const json = JSON.stringify(data, null, 2)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e');
    return `<script type="application/ld+json">\n${json}\n</script>`;
}

/**
 * Build the <script type="application/ld+json"> ItemList block for the
 * given articles (schema.org ItemList of ListItem > Article).
 */
export function buildArticlesJsonLd(articles) {
    return toJsonLdScript({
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
    });
}

/**
 * Build the JSON-LD block for conference talks and confirmed events.
 *
 * Talks are CreativeWork, not Event: Sessionize's API carries no date on a
 * session, and an Event without startDate is invalid schema.org. They are the
 * catalogue of what he speaks about, which is a different claim from "spoke at".
 *
 * Events carry `performer` — only CONFIRMED engagements reach here, because
 * Sessionize never exposes talks merely submitted to a call for papers.
 * Returns '' when there is nothing to stamp, so the markers collapse to empty
 * instead of emitting an ItemList of zero items.
 */
export function buildTalksJsonLd(talks, events) {
    const graph = [];

    if (talks.length > 0) {
        graph.push({
            '@type': 'ItemList',
            name: 'Conference talks by Fernando Prada',
            itemListElement: talks.map((t, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                    '@type': 'CreativeWork',
                    name: t.title,
                    url: t.url,
                    abstract: t.excerpt,
                    ...(t.language ? { inLanguage: t.language.toLowerCase() } : {}),
                    author: { '@id': PERSON_ID }
                }
            }))
        });
    }

    for (const e of events) {
        graph.push({
            '@type': 'Event',
            name: e.name,
            startDate: e.startDate,
            endDate: e.endDate,
            ...(e.website ? { url: e.website } : {}),
            ...(e.location ? { location: { '@type': 'Place', name: e.location } } : {}),
            eventStatus: 'https://schema.org/EventScheduled',
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            performer: { '@id': PERSON_ID }
        });
    }

    if (graph.length === 0) return '';
    return toJsonLdScript({ '@context': 'https://schema.org', '@graph': graph });
}

/** Markdown "## Talks" section: the catalogue, then confirmed events. */
export function buildLlmsTalksSection(talks, events, profileUrl) {
    const lines = ['## Talks', ''];
    lines.push(
        `Conference talks. Full speaker profile: [Sessionize](${profileUrl}). ` +
        'The catalogue is what he speaks about; the events below are confirmed engagements only.',
        ''
    );
    for (const t of talks) {
        const lang = t.language ? ` (${t.language})` : '';
        lines.push(`- [${t.title}](${t.url})${lang}: ${t.excerpt}`);
    }
    if (events.length > 0) {
        lines.push('', '### Confirmed speaking events', '');
        for (const e of events) {
            const where = e.location ? `, ${e.location}` : '';
            const link = e.website ? `[${e.name}](${e.website})` : e.name;
            lines.push(`- ${link} — ${e.startDate}${where}`);
        }
    }
    return lines.join('\n');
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
