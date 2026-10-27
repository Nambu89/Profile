// portfolio/src/data/shorts.ts
// Shorts de YouTube (@Nambu89). Para añadir uno: copiar una entrada, poner el
// id que aparece en la URL (youtube.com/shorts/<id>), su fecha de publicación
// y su portada en public/shorts/<id>.webp (un fotograma vertical, 540 px de ancho).
// Los programados (publishAt futuro) no se pintan hasta el primer build
// posterior a esa fecha: un push cualquiera, un redeploy manual en Vercel o el
// workflow diario refresh-articles cuando hay artículo nuevo en MSTechGeeks.
import type { Short } from '../types';

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@Nambu89';

export const shorts: Short[] = [
    {
        youtubeId: 'maqsG_P9ekw',
        title: {
            es: 'Agentes de Foundry con APIs propias: la guía en 5 pasos',
            en: 'Foundry agents with your own APIs: the 5-step guide',
        },
        topic: { es: 'Microsoft Foundry · OpenAPI', en: 'Microsoft Foundry · OpenAPI' },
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
        publishAt: '2026-11-03T12:00:00+01:00',
        durationSeconds: 52,
    },
];

/** Shorts ya publicados en el momento del build, del más reciente al más antiguo. */
export function publishedShorts(now: Date = new Date()): Short[] {
    return shorts
        .filter((s) => new Date(s.publishAt).getTime() <= now.getTime())
        .sort((a, b) => new Date(b.publishAt).getTime() - new Date(a.publishAt).getTime());
}
