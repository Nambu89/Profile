/**
 * Type definitions for the portfolio
 * Following Interface Segregation Principle - specific interfaces for each domain
 */

// =========================================
// Localization Types
// =========================================

/** A string with Spanish and English variants, resolved at render via useLocalized(). */
export type LocalizedString = { es: string; en: string };

// =========================================
// Personal Data Types
// =========================================

export interface PersonalInfo {
  name: string;
  title: string;
  subtitle: string;
  location: string;
  email: string;
}

export interface SocialLink {
  id: string;
  name: string;
  url: string;
  icon: 'linkedin' | 'github' | 'mail';
}

// =========================================
// Experience Types
// =========================================

export interface Experience {
  id: string;
  company: string;
  role: LocalizedString;
  startDate: Date;
  endDate: Date | null;
  description: LocalizedString;
  highlights: LocalizedString[];
  technologies?: string[];
  type: 'military' | 'corporate' | 'tech' | 'education';
  logo?: string;
  /** Optional third-party interview / press feature about this role. */
  interview?: {
    url: string;
    source: string;
    quote: LocalizedString;
  };
}

// =========================================
// Project Types
// =========================================

export interface ProjectDemo {
  apiUrl: string;
  icon: string;
  welcome: LocalizedString;
  exampleQuestions: LocalizedString[];
}

export interface Project {
  id: string;
  name: string;
  tagline: LocalizedString;
  description: LocalizedString;
  longDescription?: LocalizedString;
  technologies: string[];
  features: string[];
  liveUrl?: string;
  githubUrl?: string;
  image?: string;
  status: 'production' | 'development' | 'archived';
  highlighted: boolean;
  category: 'ai' | 'web' | 'automation' | 'other';
  demo?: ProjectDemo;

  // Case Study Fields (for highlighted projects)
  problem?: LocalizedString;
  approach?: LocalizedString;
  impact?: LocalizedString[];
  role?: LocalizedString;
  constraints?: string[];
}

// =========================================
// Enterprise Case Types
// =========================================

/**
 * Una cifra dura del caso, para la tira de métricas de la card.
 * Se renderiza grande y escaneable: es lo primero que lee un humano y lo que
 * un motor generativo extrae mejor (el paper de GEO de Princeton mide que
 * añadir estadísticas es de los cambios con más impacto en ser citado).
 */
export interface CaseMetric {
  /** La cifra tal cual se pinta: '7 min', '60+', '8x'. Corta: es tipografía grande. */
  value: string;
  label: LocalizedString;
}

/**
 * Caso enterprise anonimizado. NUNCA lleva nombre de cliente:
 * sector, problema, arquitectura, stack, métricas e impacto son lo publicable.
 */
export interface EnterpriseCase {
  id: string;
  name: LocalizedString;
  /** Sector del cliente, nunca su nombre. */
  sector: LocalizedString;
  /** Naturaleza del trabajo: producto SaaS, plataforma, rescate arquitectónico... */
  type: LocalizedString;
  problem: LocalizedString;
  architecture: LocalizedString;
  /** Cifras confirmadas. Nada de objetivos ni de metas: solo lo medido. */
  metrics?: CaseMetric[];
  impact: LocalizedString[];
  stack: string[];
  /** Términos de búsqueda para SEO/llms.txt. No se renderizan como tags. */
  keywords: string[];
  featured: boolean;
}

// =========================================
// Enablement / Leadership Types
// =========================================

export interface EnablementTrack {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
  metrics?: CaseMetric[];
  topics: LocalizedString[];
}

// =========================================
// Skills Types
// =========================================

export type SkillCategory = 'ai' | 'backend' | 'frontend' | 'cloud' | 'tools';

export interface Skill {
  id: string;
  name: string;
  icon?: string;
  category: SkillCategory;
  level: 'expert' | 'advanced' | 'intermediate';
}

export interface SkillGroup {
  category: SkillCategory;
  title: string;
  skills: Skill[];
}

// =========================================
// Animation Types
// =========================================

export interface AnimationConfig {
  duration: number;
  delay: number;
  ease: string;
}

// =========================================
// Certification Types
// =========================================

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: LocalizedString;
  credentialUrl?: string;
  badgeUrl?: string;
  featured: boolean;
}

// =========================================
// Talks Types (snapshot de Sessionize, ver scripts/fetch-talks.mjs)
// =========================================

/** Una charla del catálogo. Sin fecha ni evento: la API de Sessionize no los asocia. */
export interface Talk {
  id: string;
  title: string;
  url: string;
  /** 'ES' | 'EN' | '' — derivado del idioma que envía Sessionize. */
  language: string;
  excerpt: string;
}

/** Evento CONFIRMADO. Sessionize no expone las propuestas enviadas, y hace bien. */
export interface SpeakingEvent {
  id: string;
  name: string;
  /** ISO yyyy-mm-dd */
  startDate: string;
  endDate: string;
  location: string;
  website: string;
}

export interface TalksData {
  talks: Talk[];
  events: SpeakingEvent[];
  profileUrl: string;
}

// =========================================
// Articles Types
// =========================================

export interface Article {
  id: string;
  title: string;
  url: string;
  date: string; // ISO yyyy-mm-dd
  tags: string[];
  excerpt: string;
}
