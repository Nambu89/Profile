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
        id: 'enterprise',
        i18nKey: 'nav.enterprise',
        Component: lazy(() => import('../components/sections/Enterprise').then(m => ({ default: m.Enterprise })))
    },
    {
        id: 'projects',
        i18nKey: 'nav.projects',
        Component: lazy(() => import('../components/sections/Projects').then(m => ({ default: m.Projects })))
    },
    {
        id: 'talks',
        i18nKey: 'nav.talks',
        Component: lazy(() => import('../components/sections/Talks').then(m => ({ default: m.Talks })))
    },
    {
        id: 'articles',
        i18nKey: 'nav.articles',
        Component: lazy(() => import('../components/sections/Articles').then(m => ({ default: m.Articles })))
    },
    {
        id: 'leadership',
        i18nKey: 'nav.leadership',
        Component: lazy(() => import('../components/sections/Leadership').then(m => ({ default: m.Leadership })))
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

// No idle prefetch here on purpose: App renders all six <Component/>s
// unconditionally, so React calls every lazy() factory during the INITIAL
// render and the chunks are already in flight before window 'load'. An idle
// prefetch would only re-import cached modules, while costing six
// __vitePreload call sites + the __vite__mapDeps table on the eager entry chunk.
