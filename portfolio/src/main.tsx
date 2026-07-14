import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted fonts (replaces the Google Fonts @import removed from base.css).
// Explicit `.css` subpaths: bare package specifiers don't resolve under
// `noUncheckedSideEffectImports` + `moduleResolution: bundler` (TS2307).
// Mono ships static faces — 700 is required so the `font-weight: 600` rules
// (Projects/Journey/FerBot) match a real face instead of a synthesized bold.
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/space-grotesk/index.css'
// Latin subset only: mono is used for short ASCII labels, numbers and tags, and
// the full import shipped cyrillic/greek/vietnamese @font-face blocks that cost
// ~20 kB gzip in the RENDER-BLOCKING stylesheet (their unicode-ranges barely
// compress). The variable faces above are cheap by comparison, so they stay full.
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource/jetbrains-mono/latin-700.css'
import './i18n/config' // Initialize i18n
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
