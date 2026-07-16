export { Button } from './Button';
export { ErrorBoundary } from './ErrorBoundary';
export { SectionTitle } from './SectionTitle';
export { CaseMetrics } from './CaseMetrics';
export { ChatDemo } from './ChatDemo';
export { ParticleBackground } from './ParticleBackground';
export { HoverCard } from './HoverCard';
export { MagneticButton } from './MagneticButton';
export { ScrollProgress } from './ScrollProgress';
export { LanguageSelector } from './LanguageSelector';
// FerBot itself is NOT re-exported: a static re-export here would drag the chat
// panel (and its CSS) into the eager bundle. App.tsx imports it dynamically.
export { FerBotLauncher } from './FerBotLauncher';
