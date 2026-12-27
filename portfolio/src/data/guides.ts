// portfolio/src/data/guides.ts
// Guías en PDF (/guias/). Cada guía tiene su ficha en src/pages/guias/<slug>.astro;
// esta lista alimenta el índice y los resúmenes.
import type { Guide } from '../types';

export const guides: Guide[] = [
    {
        path: { es: '/guias/arquitectura-rag-empresas/' },
        title: { es: 'Arquitectura RAG para empresas y PYMEs en producción' },
        summary: {
            es: 'Cómo pasar RAG de un prototipo frágil a producción en PYMEs: ingesta documental, chunking, búsqueda híbrida BM25 y vectorial, permisos ACL, citas y costes.',
        },
        badge: { es: 'Guía técnica · Lectura web' },
        cover: '/guias/arquitectura-rag-empresas.webp',
        datePublished: '2026-12-27',
    },
    {
        path: { es: '/guias/guias-aesia-cumplimiento-ia/' },
        title: { es: 'Guías de la AESIA: cumplimiento técnico del AI Act en España' },
        summary: {
            es: 'Mapa práctico de las 16 guías de la AESIA para PYMEs en España: fechas de aplicación del AI Act, requisitos técnicos y cómo generar evidencias reales desde código.',
        },
        badge: { es: 'Guía regulatoria · Lectura web' },
        cover: '/guias/guias-aesia-cumplimiento-ia.webp',
        datePublished: '2026-12-27',
    },
    {
        path: { es: '/guias/azure-ai-foundry/' },
        title: { es: 'Azure AI Foundry y Microsoft Foundry: mapa técnico y arquitectura' },
        summary: {
            es: 'Qué cambió entre Azure AI Studio, Azure AI Foundry y Microsoft Foundry, cómo encajan Foundry Tools y cuándo elegir Prompt Agent, Hosted Agent o Copilot Studio.',
        },
        badge: { es: 'Guía de plataforma · Lectura web' },
        cover: '/guias/azure-ai-foundry.webp',
        datePublished: '2026-12-27',
    },
    {
        path: { es: '/guias/vertex-ai-agent-builder/' },
        title: { es: 'Vertex AI Agent Builder frente a ADK: comparativa técnica' },
        summary: {
            es: 'Diferencias técnicas entre Vertex AI Agent Builder, ADK en Agent Engine y Cloud Run, RAG Engine, seguridad con VPC Service Controls y portabilidad con MCP.',
        },
        badge: { es: 'Comparativa técnica · Lectura web' },
        cover: '/guias/vertex-ai-agent-builder.webp',
        datePublished: '2026-12-27',
    },
    {
        path: { es: '/guias/como-elegir-consultor-ia-empresas/' },
        title: { es: 'Cómo elegir un consultor de IA para PYMEs en España' },
        summary: {
            es: 'Checklist de 12 preguntas técnicas para evaluar consultores de IA, señales de alerta antes de firmar y rangos orientativos reales para PYMEs y empresas medianas.',
        },
        badge: { es: 'Guía de compra · PYMEs' },
        cover: '/guias/como-elegir-consultor-ia-empresas.webp',
        datePublished: '2026-12-27',
    },
    {
        path: { es: '/guias/tu-primer-hosted-agent/' },
        title: { es: 'Tu primer Hosted Agent en Foundry' },
        summary: {
            es: 'Del código en Python al agente desplegado con azd: requisitos, la API de precios de Azure, los comandos en orden, trazas, versiones y los errores que me encontré.',
        },
        cover: '/guias/tu-primer-hosted-agent.webp',
        pages: 8,
        datePublished: '2026-12-09',
    },
    {
        path: { es: '/guias/prompt-agent-o-hosted-agent/' },
        title: { es: '¿Prompt Agent o Hosted Agent?' },
        summary: {
            es: 'Los dos tipos de agente de Microsoft Foundry: configurar o traer tu propio código. Qué te da cada uno, cuánto cuesta, cómo afecta a tu red y cuándo dar el salto.',
        },
        cover: '/guias/prompt-agent-o-hosted-agent.webp',
        pages: 8,
        datePublished: '2026-12-01',
    },
    {
        path: { es: '/guias/browser-automation-o-computer-use/' },
        title: { es: '¿Browser Automation o Computer Use?' },
        summary: {
            es: 'Las dos herramientas de Microsoft Foundry para que un agente use una web o una aplicación sin API: cómo funciona cada una, sus límites y los riesgos que avisa Microsoft.',
        },
        cover: '/guias/browser-automation-o-computer-use.webp',
        pages: 8,
        datePublished: '2026-11-24',
    },
    {
        path: { es: '/guias/un-agente-o-varios/' },
        title: { es: '¿Un agente o varios?' },
        summary: {
            es: 'Cuándo partir tu agente en varios: el precio de cada agente de más, los tres casos en los que Microsoft recomienda empezar con varios y la trampa de los roles.',
        },
        cover: '/guias/un-agente-o-varios.webp',
        pages: 8,
        datePublished: '2026-11-17',
    },
    {
        path: { es: '/guias/donde-construyo-mi-agente/' },
        title: { es: '¿Dónde construyo mi agente?' },
        summary: {
            es: 'Agent Builder, Copilot Studio, Microsoft Foundry o GPU con contenedores: cuándo elegir cada camino y cómo validar la decisión.',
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
