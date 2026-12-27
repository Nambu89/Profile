// portfolio/src/data/shorts.ts
// Shorts de YouTube (@Nambu89). Para añadir uno: copiar una entrada, poner el
// id que aparece en la URL (youtube.com/shorts/<id>), su fecha de publicación
// y su portada en public/shorts/<id>.webp (un fotograma vertical, 540 px de ancho).
// Qué se pinta lo decide YouTube: el workflow refresh-shorts.yml comprueba cada
// hora (y el prebuild en cada build) qué vídeos son ya públicos y lo guarda en
// shorts-live.json. Cuando uno se publica, el workflow commitea y Cloudflare
// despliega solo. Si un id aún no se ha comprobado, manda publishAt.
import type { Short } from '../types';
import liveStatus from './shorts-live.json';
import { isLive } from '../../scripts/lib/shorts-status.mjs';

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@Nambu89';

export const shorts: Short[] = [
    {
        youtubeId: 'Vw1tGECS-jc',
        title: {
            es: 'Prompt Agent o Hosted Agent: 2 tipos de agente en Foundry',
            en: 'Prompt Agent or Hosted Agent: 2 agent types in Foundry',
        },
        topic: { es: 'Microsoft Foundry · Agent Service', en: 'Microsoft Foundry · Agent Service' },
        description: {
            es: 'Los dos tipos de agente de Microsoft Foundry: un Prompt Agent es pura configuración y un Hosted Agent es tu propio código en un contenedor. Los dos admiten las mismas herramientas; cambia quién escribe y opera la lógica.',
            en: 'The two agent types in Microsoft Foundry: a Prompt Agent is pure configuration and a Hosted Agent is your own code in a container. Both support the same tools; what changes is who writes and runs the logic.',
        },
        publishAt: '2026-12-01T11:00:00+01:00',
        durationSeconds: 60,
    },
    {
        youtubeId: '4dZku3hipMU',
        title: {
            es: 'Browser Automation o Computer Use en 50 segundos',
            en: 'Browser Automation or Computer Use in 50 seconds',
        },
        topic: { es: 'Microsoft Foundry · Herramientas', en: 'Microsoft Foundry · Tools' },
        description: {
            es: 'Las dos herramientas de Microsoft Foundry para que un agente use una web o una aplicación sin API: Browser Automation (GA, sobre Playwright Workspaces) y Computer Use (preview, en una máquina aislada).',
            en: 'The two Microsoft Foundry tools that let an agent use a website or an app without an API: Browser Automation (GA, on Playwright Workspaces) and Computer Use (preview, in an isolated machine).',
        },
        publishAt: '2026-11-24T11:00:00+01:00',
        durationSeconds: 51,
    },
    {
        youtubeId: 'brP0nNAs0mI',
        title: {
            es: 'Un agente o varios: los 3 casos de Microsoft',
            en: 'One agent or many: Microsoft\'s 3 cases',
        },
        topic: { es: 'Agentes de IA · Orquestación', en: 'AI agents · Orchestration' },
        description: {
            es: 'Cuándo partir un agente de IA en varios, según el Cloud Adoption Framework de Microsoft: los tres casos para empezar con varios, el precio de cada agente de más y la trampa de los roles.',
            en: 'When to split an AI agent into several, according to Microsoft\'s Cloud Adoption Framework: the three cases to start with many, the cost of every extra agent and the roles trap.',
        },
        publishAt: '2026-11-17T11:00:00+01:00',
        durationSeconds: 54,
    },
    {
        youtubeId: 'erjt7zj8Hhs',
        title: {
            es: '¿Dónde construyo mi agente? 4 caminos en Microsoft',
            en: 'Where should I build my agent? 4 paths in Microsoft',
        },
        topic: { es: 'Agent Builder · Copilot Studio · Foundry', en: 'Agent Builder · Copilot Studio · Foundry' },
        description: {
            es: 'Agent Builder, Copilot Studio, Microsoft Foundry o GPU con contenedores: cuándo elegir cada camino para construir un agente de IA, según el Cloud Adoption Framework de Microsoft.',
            en: 'Agent Builder, Copilot Studio, Microsoft Foundry or GPUs and containers: when to pick each path to build an AI agent, according to Microsoft\'s Cloud Adoption Framework.',
        },
        publishAt: '2026-11-10T11:45:00+01:00',
        durationSeconds: 56,
    },
    {
        youtubeId: 'maqsG_P9ekw',
        title: {
            es: 'Agentes de Foundry con APIs propias: la guía en 5 pasos',
            en: 'Foundry agents with your own APIs: the 5-step guide',
        },
        topic: { es: 'Microsoft Foundry · OpenAPI', en: 'Microsoft Foundry · OpenAPI' },
        description: {
            es: 'Cómo usar en un agente de Microsoft Foundry una herramienta que no viene de serie, como Content Understanding, con la herramienta OpenAPI: contrato, operationId, conexión de proyecto y la trampa del 202 asíncrono.',
            en: 'How to give a Microsoft Foundry agent a tool it does not ship with, such as Content Understanding, through the OpenAPI tool: contract, operationId, project connection and the async 202 trap.',
        },
        publishAt: '2026-10-28T10:00:00+01:00',
        durationSeconds: 64,
    },
    {
        youtubeId: 'ckjNTomIo9E',
        title: {
            es: 'OCR en Azure en 2026: el servicio que recomienda Microsoft',
            en: 'OCR on Azure in 2026: the service Microsoft now recommends',
        },
        topic: { es: 'Content Understanding · Document Intelligence', en: 'Content Understanding · Document Intelligence' },
        description: {
            es: 'Para leer texto y estructura en proyectos nuevos, Microsoft ahora recomienda Content Understanding. Cuándo sigue siendo mejor Document Intelligence y la regla para elegir.',
            en: 'For reading text and layout in new projects, Microsoft now recommends Content Understanding. When Document Intelligence is still the better pick, and the rule to choose.',
        },
        publishAt: '2026-11-03T11:00:00+01:00',
        durationSeconds: 52,
    },
];

/** Shorts ya públicos en YouTube en el momento del build, del más reciente al más antiguo. */
export function publishedShorts(now: Date = new Date(), status: Record<string, string> = liveStatus): Short[] {
    return shorts
        .filter((s) => isLive(s, status, now))
        .sort((a, b) => new Date(b.publishAt).getTime() - new Date(a.publishAt).getTime());
}
