// portfolio/src/pages/podcast/feed.xml.ts
// Feed RSS del podcast para las apps (Apple Podcasts, Spotify, Pocket Casts...).
// Se genera en el build: cada episodio publicado entra con su MP3 de Cloudflare R2.
// El canal va en castellano, como el audio; por eso no hay versión /en.
import type { APIRoute } from 'astro';
import { useTranslations } from '../../i18n/utils.ts';
import { PODCAST_COVER, PODCAST_HOSTS, PODCAST_NAME, PODCAST_OWNER, episodeSlug, getPublishedEpisodes, highlightsOf } from '../../lib/podcast.ts';
import { buildPodcastFeed } from '../../../scripts/lib/podcast.mjs';

export const GET: APIRoute = async ({ site }) => {
	const base = site ?? new URL('https://fernandopradagorge.dev');
	const t = useTranslations('es');
	const episodes = (await getPublishedEpisodes()).flatMap((entry) =>
		entry.data.audio
			? [{
				slug: episodeSlug(entry),
				number: entry.data.number,
				title: entry.data.title,
				date: entry.data.date,
				publishedAt: entry.data.publishedAt,
				dialogue: entry.data.dialogue === true,
				headlines: highlightsOf(entry).map((s) => s.headline ?? s.title),
				audio: entry.data.audio,
			}]
			: [],
	);
	const body = buildPodcastFeed({
		site: base.href,
		title: PODCAST_NAME,
		description: `${t('podcast.subtitle')} ${t('podcast.aiNoticeDialogue')}`,
		author: 'Fernando Prada',
		hosts: PODCAST_HOSTS,
		cover: new URL(PODCAST_COVER, base).href,
		owner: PODCAST_OWNER,
		episodes,
	});
	return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
