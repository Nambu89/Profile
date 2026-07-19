/**
 * Gemelo markdown de cada ficha de caso: /casos/<slug>.md junto a su HTML.
 *
 * Es el patrón que están adoptando los modelos de lenguaje para consumir
 * contenido sin pelearse con el DOM, y aquí sale casi gratis porque el
 * contenido ya vive en MDX. La búsqueda asistida por IA es uno de los cuatro
 * canales de entrada del sitio.
 *
 * El formateo vive en scripts/lib/llms.mjs, compartido con el generador de
 * llms.txt: un único sitio donde decidir qué partes de la ficha son citables.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCases, slugOf, type CaseEntry } from '../../lib/cases.ts';
import { formatCaseTwin } from '../../../scripts/lib/llms.mjs';

export const getStaticPaths: GetStaticPaths = async () => {
    const cases = await getCases('es');
    return cases.map((entry) => ({ params: { slug: slugOf(entry) }, props: { entry } }));
};

export const GET: APIRoute = ({ props }) => {
    const { entry } = props as { entry: CaseEntry };
    const markdown = formatCaseTwin(entry.data, entry.body ?? '', {
        lang: 'es',
        slug: slugOf(entry),
    });

    return new Response(markdown, {
        headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    });
};
