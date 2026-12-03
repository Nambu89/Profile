import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui.ts';

export type EpisodeEntry = CollectionEntry<'podcast'>;
export type EpisodeSource = EpisodeEntry['data']['sources'][number];

/** Nombre del podcast. El mismo en las dos lenguas: el audio es en castellano. */
export const PODCAST_NAME = 'La semana en IA';

/** Quién presenta desde el ep. 2, como sale en el feed (<itunes:author>). El feed va en castellano. */
export const PODCAST_HOSTS = 'Fernando Prada y Andrea Berges';
export const PODCAST_COVER = '/podcast/cover.jpg';

/**
 * Propietario del feed (<itunes:owner>). Spotify for Creators y Apple Podcasts envían a este
 * email el código para verificar el podcast. Es público en el feed: Fernando lo eligió así.
 */
export const PODCAST_OWNER = { name: 'Fernando Prada', email: 'fernandopradagorge@gmail.com' } as const;

/** Ficha del programa en Spotify (dado de alta en Spotify for Creators el 26 nov 2026). */
export const PODCAST_SPOTIFY_URL = 'https://open.spotify.com/show/2pfnSKufs9QpTNVZkdA2h5';

/** Música de intro y cierre (portfolio/podcast-assets/README.md). Nombres propios: no se traducen. */
export const PODCAST_MUSIC = {
	track: 'Podcast Music Vol. 15 [Futuristic Intro]',
	author: 'Sascha Ende',
	url: 'https://ende.app/en/song/13179-podcast-music-vol-15-futuristic-intro',
	license: 'CC BY 4.0',
	licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
} as const;

/** Datos de la serie para el JSON-LD (Schema.astro, tipos podcastSeries y podcastEpisode). */
export function podcastSeriesSchema(description: string) {
	return { name: PODCAST_NAME, description, cover: PODCAST_COVER, feed: '/podcast/feed.xml' };
}

/**
 * Solo los episodios aprobados y con audio. Un borrador mergeado sin audio todavía
 * (la narración tarda unos minutos tras el merge) no aparece hasta que se publica.
 */
export async function getPublishedEpisodes(): Promise<EpisodeEntry[]> {
	const all = await getCollection('podcast', (e) => e.data.status === 'published' && e.data.audio !== undefined);
	return all.sort((a, b) => b.data.number - a.data.number);
}

/** El loader glob da 'ep-001' para ep-001.md. */
export function episodeSlug(entry: EpisodeEntry): string {
	return entry.id;
}

export function podcastPath(lang: Lang, slug?: string): string {
	const base = lang === 'en' ? '/en/podcast/' : '/podcast/';
	return slug ? `${base}${slug}/` : base;
}

/** "12 min" o "1 h 5 min". */
export function formatDuration(seconds: number): string {
	const minutes = Math.max(1, Math.round(seconds / 60));
	if (minutes < 60) return `${minutes} min`;
	return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

/** Fecha corta del episodio en el idioma de la página. Las fechas son YYYY-MM-DD. */
export function formatDay(iso: string, lang: Lang): string {
	return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'es-ES', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC',
	}).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

export function highlightsOf(entry: EpisodeEntry): EpisodeSource[] {
	return entry.data.sources.filter((s) => s.highlight);
}

export function othersOf(entry: EpisodeEntry): EpisodeSource[] {
	return entry.data.sources.filter((s) => !s.highlight);
}
