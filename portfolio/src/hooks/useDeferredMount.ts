import { useEffect, useState } from 'react';

/**
 * Reports whether WebGL can actually be created in this browser.
 *
 * React error boundaries do NOT catch a failed WebGL context creation (it
 * happens outside render, inside R3F's canvas setup), so the only safe move
 * is to never mount the Canvas at all when there is no GL support.
 * The probe context is released immediately — browsers cap the number of
 * live contexts (~16) and we must not burn one on a feature check.
 */
function hasWebGL(): boolean {
    try {
        const canvas = document.createElement('canvas');
        const gl =
            (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ??
            (canvas.getContext('webgl') as WebGLRenderingContext | null);
        if (!gl) return false;
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return true;
    } catch {
        return false;
    }
}

/**
 * Defers mounting of heavy, purely-decorative components (e.g. WebGL).
 *
 * Returns `true` only after the window 'load' event has fired AND the browser
 * reports idle time (requestIdleCallback, setTimeout(200) fallback) — so the
 * heavy chunk never competes with the critical render path.
 *
 * Returns `false` PERMANENTLY when the component would be unwanted or
 * impossible: reduced-motion preference, small-viewport / coarse-pointer
 * device, or no WebGL support. In those cases the chunk is never requested.
 */
export function useDeferredMount(): boolean {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const blocked =
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            window.matchMedia('(max-width: 768px), (pointer: coarse)').matches ||
            !hasWebGL();
        if (blocked) return;

        let cancelled = false;
        let idleHandle: number | undefined;
        let timeoutHandle: number | undefined;

        const mount = () => {
            if (!cancelled) setReady(true);
        };

        const schedule = () => {
            if (cancelled) return;
            // `typeof`, not `'x' in window`: rIC is non-optional in lib.dom, so an
            // `in` guard narrows `window` itself to `never` in the else branch (TS2339).
            if (typeof window.requestIdleCallback === 'function') {
                idleHandle = window.requestIdleCallback(mount);
            } else {
                timeoutHandle = window.setTimeout(mount, 200);
            }
        };

        if (document.readyState === 'complete') {
            schedule();
        } else {
            window.addEventListener('load', schedule, { once: true });
        }

        return () => {
            cancelled = true;
            window.removeEventListener('load', schedule);
            if (idleHandle !== undefined) window.cancelIdleCallback(idleHandle);
            if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle);
        };
    }, []);

    return ready;
}
