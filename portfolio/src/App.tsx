/**
 * Main App Component - Root of the application
 * Following Single Responsibility: Only handles layout composition
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Analytics } from '@vercel/analytics/react';
import { track } from '@vercel/analytics';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Navbar } from './components/layout';
import { Hero } from './components/sections/Hero';
import { ScrollProgress, FerBotLauncher, ErrorBoundary } from './components/ui';
import { sections } from './data/sections';

// Styles
import './styles/variables.css';
import './styles/base.css';
import './styles/animations.css';

// FerBot chat panel — loaded on first open (launcher click or 'openFerBot' event).
// Keep this specifier identical to the prefetch below so both resolve to one chunk.
const FerBot = lazy(() => import('./components/ui/FerBot').then(m => ({ default: m.FerBot })));

/** Reserves viewport-sized space while a lazy section chunk loads
 *  (prevents layout shift and ScrollTrigger mis-measurement). */
const SectionSkeleton: React.FC = () => (
  <div className="section-skeleton" style={{ minHeight: '100vh' }} aria-hidden="true" />
);

const App: React.FC = () => {
  const { t } = useTranslation();
  const [ferbotActive, setFerbotActive] = useState(false);

  // Ensure page starts at top on load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Preserved: FerBot.toggleChat fired this on first open, and the launcher
  // now owns that first open. Reopens still fire it from inside FerBot.
  const handleLauncherClick = () => {
    track('ferbot_opened');
    setFerbotActive(true);
  };

  // Mount the chat when the Hero CTA (or anything else) fires the global event.
  // Once FerBot is mounted its own listener handles subsequent opens.
  useEffect(() => {
    const activate = () => setFerbotActive(true);
    window.addEventListener('openFerBot', activate);
    return () => window.removeEventListener('openFerBot', activate);
  }, []);

  // Warm the FerBot chunk while the browser is idle, so the first open is instant.
  // The section chunks need no prefetch: all six <Component/>s below are rendered
  // unconditionally, so their lazy() factories already run on the initial render.
  // FerBot is the only chunk that stays unrequested until the user acts.
  useEffect(() => {
    // Never prefetch under automation. The postbuild prerender drives this page
    // with Playwright and snapshots the DOM: any chunk imported here gets a
    // <link rel="modulepreload"> injected by Vite's preload helper, which would
    // then be baked into dist/index.html and load eagerly — before `load` — for
    // every real visitor, defeating the point of lazy-loading it.
    if (navigator.webdriver) return;

    let cancelled = false;
    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;

    const prefetch = () => {
      if (cancelled) return;
      void import('./components/ui/FerBot');
    };

    const schedule = () => {
      if (cancelled) return;
      // `typeof`, not `'x' in window`: rIC is non-optional in lib.dom, so an
      // `in` guard narrows `window` to `never` in the else branch (TS2339).
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(prefetch);
      } else {
        timeoutHandle = window.setTimeout(prefetch, 200);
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

  return (
    <>
      <Analytics />
      <SpeedInsights />
      <a href="#main-content" className="skip-to-content">
        {t('a11y.skipToContent')}
      </a>
      <ScrollProgress />
      <Navbar />
      {ferbotActive ? (
        // Keep the launcher on screen while the chunk is in flight — a null fallback
        // makes the button vanish between click and arrival on a slow connection.
        // This copy is inert: a second click must not queue a double-open.
        <Suspense fallback={<FerBotLauncher onOpen={() => {}} />}>
          <FerBot initialOpen />
        </Suspense>
      ) : (
        <FerBotLauncher onOpen={handleLauncherClick} />
      )}
      <main id="main-content">
        <Hero />
        {/* One ErrorBoundary per section, not one around all six: a section that
            throws at render — or whose lazy chunk fails to fetch (a returning
            visitor on a stale index.html after a redeploy) — is isolated, so the
            other five still render. Fallback stays null: a dead section vanishes
            quietly instead of showing a broken box, and the prerender snapshot
            keeps the surviving sections instead of timing out to the SPA shell. */}
        {sections.map(({ id, Component }) => (
          <ErrorBoundary key={id} fallback={null}>
            <Suspense fallback={<SectionSkeleton />}>
              <Component />
            </Suspense>
          </ErrorBoundary>
        ))}
      </main>
    </>
  );
};

export default App;
