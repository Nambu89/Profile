/**
 * Main App Component - Root of the application
 * Following Single Responsibility: Only handles layout composition
 */

import React, { Suspense, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Analytics } from '@vercel/analytics/react';
import { Navbar, MouseGlow } from './components/layout';
import { Hero } from './components/sections/Hero';
import { ScrollProgress, FerBot, ErrorBoundary } from './components/ui';
import { sections } from './data/sections';

// Styles
import './styles/variables.css';
import './styles/base.css';
import './styles/animations.css';

/** Reserves viewport-sized space while a lazy section chunk loads
 *  (prevents layout shift and ScrollTrigger mis-measurement). */
const SectionSkeleton: React.FC = () => (
  <div className="section-skeleton" style={{ minHeight: '100vh' }} aria-hidden="true" />
);

const App: React.FC = () => {
  const { t } = useTranslation();

  // Ensure page starts at top on load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Analytics />
      <a href="#main-content" className="skip-to-content">
        {t('a11y.skipToContent')}
      </a>
      <ScrollProgress />
      <MouseGlow />
      <Navbar />
      <FerBot />
      <main id="main-content">
        <Hero />
        <ErrorBoundary>
          {sections.map(({ id, Component }) => (
            <Suspense key={id} fallback={<SectionSkeleton />}>
              <Component />
            </Suspense>
          ))}
        </ErrorBoundary>
      </main>
    </>
  );
};

export default App;
