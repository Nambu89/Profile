import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

/** Whatever the inline script in index.html already resolved before first paint. */
function currentTheme(): Theme {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

/** True only once the visitor has picked a theme by hand. */
function hasExplicitChoice(): boolean {
    try {
        const v = localStorage.getItem(STORAGE_KEY);
        return v === 'light' || v === 'dark';
    } catch {
        return false;
    }
}

/**
 * Reads the theme the inline script in index.html already applied — it never
 * resolves the theme itself, so there is one source of truth and no flash.
 *
 * `<meta name="theme-color">` is kept in sync here rather than in the markup:
 * two metas with media="(prefers-color-scheme)" would ignore a manual choice,
 * which is the same trap that made FerBot's old @media block wrong.
 */
export function useTheme() {
    const [theme, setTheme] = useState<Theme>(currentTheme);

    const apply = useCallback((next: Theme) => {
        const root = document.documentElement;

        // The cross-fade only exists while this class is on: see base.css. It is
        // not permanent on purpose — a global colour transition would also fire
        // on first paint and fade the page in from unstyled.
        root.classList.add('theme-switching');
        window.setTimeout(() => root.classList.remove('theme-switching'), 320);

        root.setAttribute('data-theme', next);
        document.querySelector('meta[name="theme-color"]')
            ?.setAttribute('content', next === 'light' ? '#fafafa' : '#0a0a0b');
        setTheme(next);
    }, []);

    const toggle = useCallback(() => {
        const next: Theme = currentTheme() === 'light' ? 'dark' : 'light';
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            /* Safari private mode: the choice just won't survive a reload. */
        }
        apply(next);
    }, [apply]);

    // Follow the OS while the visitor hasn't chosen. Once they have, their pick
    // wins — flipping the laptop to light at sunset must not undo it.
    useEffect(() => {
        const mq = window.matchMedia('(prefers-color-scheme: light)');
        const onChange = (e: MediaQueryListEvent) => {
            if (!hasExplicitChoice()) apply(e.matches ? 'light' : 'dark');
        };
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, [apply]);

    return { theme, toggle };
}
