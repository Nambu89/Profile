/**
 * Sections registry - single source of truth for below-the-fold sections.
 * Drives App.tsx rendering, Navbar links, and section numbers.
 * Hero stays eager and lives outside this registry.
 */

import { lazy } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';

export interface SectionDef {
    id: string;
    i18nKey: string;
    Component: LazyExoticComponent<ComponentType>;
}

export const sections: SectionDef[] = [
    {
        id: 'about',
        i18nKey: 'nav.about',
        Component: lazy(() => import('../components/sections/About').then(m => ({ default: m.About })))
    },
    {
        id: 'journey',
        i18nKey: 'nav.journey',
        Component: lazy(() => import('../components/sections/Journey').then(m => ({ default: m.Journey })))
    },
    {
        id: 'projects',
        i18nKey: 'nav.projects',
        Component: lazy(() => import('../components/sections/Projects').then(m => ({ default: m.Projects })))
    },
    {
        id: 'articles',
        i18nKey: 'nav.articles',
        Component: lazy(() => import('../components/sections/Articles').then(m => ({ default: m.Articles })))
    },
    {
        id: 'skills',
        i18nKey: 'nav.skills',
        Component: lazy(() => import('../components/sections/Skills').then(m => ({ default: m.Skills })))
    },
    {
        id: 'contact',
        i18nKey: 'nav.contact',
        Component: lazy(() => import('../components/sections/Contact').then(m => ({ default: m.Contact })))
    }
];

/** Section number derived from registry order: '01', '02', ... */
export function sectionNumber(id: string): string {
    return String(sections.findIndex((s) => s.id === id) + 1).padStart(2, '0');
}

/**
 * Warm the lazy section chunks while the browser is idle, so Suspense never
 * shows an empty fallback when the user scrolls.
 *
 * The import paths must mirror the lazy() calls above — Vite dedupes identical
 * specifiers into the same chunk, so these resolve to exactly the chunks the
 * registry already points at (no duplicated code, no extra chunks).
 *
 * Call sites must gate this behind window 'load' + idle. See App.tsx.
 */
export function prefetchSections(): void {
    void Promise.allSettled([
        import('../components/sections/About'),
        import('../components/sections/Journey'),
        import('../components/sections/Projects'),
        import('../components/sections/Articles'),
        import('../components/sections/Skills'),
        import('../components/sections/Contact')
    ]);
}
