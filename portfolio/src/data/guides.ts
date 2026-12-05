// portfolio/src/data/guides.ts
// Guías en PDF (/guias y /en/guides). Cada guía tiene su ficha en
// src/pages/guias/<slug>.astro y src/pages/en/guides/<slug>.astro; esta lista
// solo alimenta el índice. Para añadir una: PDF y portada en public/guias/,
// las dos fichas y una entrada aquí.
import type { Guide } from '../types';

export const guides: Guide[] = [
    {
        path: { es: '/guias/tu-primer-hosted-agent/', en: '/en/guides/your-first-hosted-agent/' },
        title: { es: 'Tu primer Hosted Agent en Foundry', en: 'Your first Hosted Agent in Foundry' },
        summary: {
            es: 'Del código en Python al agente desplegado con azd: requisitos, la API de precios de Azure, los comandos en orden, trazas, versiones y los errores que me encontré.',
            en: 'From Python code to a deployed agent with azd: prerequisites, the Azure prices API, the commands in order, traces, versions and the errors I ran into.',
        },
        cover: '/guias/tu-primer-hosted-agent.webp',
        pages: 8,
        datePublished: '2026-12-09',
    },
    {
        path: { es: '/guias/prompt-agent-o-hosted-agent/', en: '/en/guides/prompt-agent-or-hosted-agent/' },
        title: { es: '¿Prompt Agent o Hosted Agent?', en: 'Prompt Agent or Hosted Agent?' },
        summary: {
            es: 'Los dos tipos de agente de Microsoft Foundry: configurar o traer tu propio código. Qué te da cada uno, cuánto cuesta, cómo afecta a tu red y cuándo dar el salto.',
            en: 'The two agent types in Microsoft Foundry: configure or bring your own code. What each gives you, what it costs, how it affects your network and when to make the jump.',
        },
        cover: '/guias/prompt-agent-o-hosted-agent.webp',
        pages: 8,
        datePublished: '2026-12-01',
    },
    {
        path: { es: '/guias/browser-automation-o-computer-use/', en: '/en/guides/browser-automation-or-computer-use/' },
        title: { es: '¿Browser Automation o Computer Use?', en: 'Browser Automation or Computer Use?' },
        summary: {
            es: 'Las dos herramientas de Microsoft Foundry para que un agente use una web o una aplicación sin API: cómo funciona cada una, sus límites y los riesgos que avisa Microsoft.',
            en: 'The two Microsoft Foundry tools that let an agent use a website or an app without an API: how each one works, its limits and the risks Microsoft warns about.',
        },
        cover: '/guias/browser-automation-o-computer-use.webp',
        pages: 8,
        datePublished: '2026-11-24',
    },
    {
        path: { es: '/guias/un-agente-o-varios/', en: '/en/guides/one-agent-or-many/' },
        title: { es: '¿Un agente o varios?', en: 'One agent or many?' },
        summary: {
            es: 'Cuándo partir tu agente en varios: el precio de cada agente de más, los tres casos en los que Microsoft recomienda empezar con varios y la trampa de los roles.',
            en: 'When to split your agent: the cost of every extra agent, the three cases where Microsoft recommends starting with many, and the roles trap.',
        },
        cover: '/guias/un-agente-o-varios.webp',
        pages: 8,
        datePublished: '2026-11-17',
    },
    {
        path: { es: '/guias/donde-construyo-mi-agente/', en: '/en/guides/where-to-build-my-agent/' },
        title: { es: '¿Dónde construyo mi agente?', en: 'Where should I build my agent?' },
        summary: {
            es: 'Agent Builder, Copilot Studio, Microsoft Foundry o GPU con contenedores: cuándo elegir cada camino y cómo validar la decisión.',
            en: 'Agent Builder, Copilot Studio, Microsoft Foundry or GPUs and containers: when to pick each path and how to validate the choice.',
        },
        cover: '/guias/donde-construyo-mi-agente.webp',
        pages: 9,
        datePublished: '2026-11-10',
    },
];

/** Del más reciente al más antiguo. */
export function sortedGuides(): Guide[] {
    return [...guides].sort((a, b) => b.datePublished.localeCompare(a.datePublished));
}
