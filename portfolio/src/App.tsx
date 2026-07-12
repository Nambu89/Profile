/**
 * Main App Component - Root of the application
 * Following Single Responsibility: Only handles layout composition
 */

import React, { Suspense, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Navbar, MouseGlow } from './components/layout';
import { Hero } from './components/sections/Hero';
import { ScrollProgress, FerBot } from './components/ui';
import { sections } from './data/sections';

// Styles
import './styles/variables.css';
import './styles/base.css';
import './styles/animations.css';

const App: React.FC = () => {
  // Ensure page starts at top on load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Analytics />
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>
      <ScrollProgress />
      <MouseGlow />
      <Navbar />
      <FerBot />
      <main id="main-content">
        <Hero />
        {sections.map(({ id, Component }) => (
          <Suspense key={id} fallback={null}>
            <Component />
          </Suspense>
        ))}
      </main>
    </>
  );
};

export default App;
