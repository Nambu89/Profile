/**
 * Markdown twin of each case page: /en/cases/<slug>.md alongside its HTML.
 *
 * Mirrors src/pages/casos/[slug].md.ts for the English locale. Formatting
 * lives in scripts/lib/llms.mjs, shared with the llms.txt generator, so the
 * decision of which parts of a ficha are citable is made in one place.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCases, slugOf, type CaseEntry } from '../../../lib/cases.ts';
import { formatCaseTwin } from '../../../../scripts/lib/llms.mjs';

export const getStaticPaths: GetStaticPaths = async () => {
    const cases = await getCases('en');
    return cases.map((entry) => ({ params: { slug: slugOf(entry) }, props: { entry } }));
};

export const GET: APIRoute = ({ props }) => {
    const { entry } = props as { entry: CaseEntry };
    const markdown = formatCaseTwin(entry.data, entry.body ?? '', {
        lang: 'en',
        slug: slugOf(entry),
    });

    return new Response(markdown, {
        headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    });
};
