/**
 * FerBotIsland — the site's single React island, mounted from Base.astro
 * with `client:idle`.
 *
 * Deliberately does NOT import anything from `../../i18n`: that dictionary
 * has ~120 keys and only a dozen are ever needed here. Astro resolves them
 * server-side (`useTranslations(lang)` in Base.astro) and passes the already
 * -translated strings down as plain props, so the browser only ever
 * downloads the handful of strings this component actually renders — the
 * same pattern used for the theme toggle before it was ported to vanilla JS.
 *
 * FerBot.tsx itself is SSR-safe (all `window`/`document`/`localStorage`
 * access lives inside `useEffect`, never in render), so `client:idle` can
 * render its initial (closed) markup on the server without touching a DOM
 * that doesn't exist yet in Node. `client:only` was ruled out precisely
 * because it would have skipped that server render, leaving the floating
 * launcher button missing from the HTML crawlers and slow connections see.
 */

import type React from 'react';
import { FerBot, type FerBotLabels } from '../ui/FerBot';

interface FerBotIslandProps {
    lang: string;
    labels: FerBotLabels;
}

export const FerBotIsland: React.FC<FerBotIslandProps> = ({ lang, labels }) => {
    return <FerBot lang={lang} labels={labels} />;
};
