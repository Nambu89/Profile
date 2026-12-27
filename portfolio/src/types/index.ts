/**
 * Type definitions for the portfolio
 * Following Interface Segregation Principle - specific interfaces for each domain
 */

// =========================================
// Localization Types
// =========================================

/** A string with Spanish copy and optional legacy English field. */
export type LocalizedString = { es: string; en?: string };

// =========================================
// Personal Data Types
// =========================================

export interface PersonalInfo {
  /** Nombre corto, el de la marca: menú, pie y sufijo de los títulos. */
  name: string;
  /** Nombre completo, con tilde, como en LinkedIn. Va en el schema, la home y el perfil. */
  fullName: string;
  /** Título profesional, igual en ambos idiomas a propósito. */
  title: string;
  location: string;
  email: string;
}
// `subtitle` se eliminó: era una cadena plana en inglés que se colaba en las
// páginas españolas. Los textos visibles van por t() (src/i18n/ui.ts), donde
// la simetría ES/EN la vigila un test. Un campo de dato sin idioma es un
// footgun: quitarlo del tipo impide que vuelva.

export interface SocialLink {
  id: string;
  name: string;
  url: string;
  icon: 'linkedin' | 'github' | 'mail' | 'youtube';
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

export interface Project {
  id: string;
  /** Marca (igual en los dos idiomas) o nombre descriptivo traducible. */
  name: string | LocalizedString;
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

/** Reconocimiento (no es una certificación): p. ej. Microsoft MVP. */
export interface Award {
  id: string;
  name: string;
  issuer: string;
  /** Categoría o área del reconocimiento (en el MVP, la área técnica). */
  category: LocalizedString;
  date: LocalizedString;
  /** Año del reconocimiento, para el JSON-LD. */
  year: number;
  /** Perfil público que lo acredita, si existe. */
  url?: string;
  /** Insignia en public/badges/. */
  badgeUrl?: string;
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
// Shorts Types (vídeos verticales de YouTube, ver src/data/shorts.ts)
// =========================================

export interface Short {
  /** Id del vídeo en YouTube: lo que va detrás de /shorts/ en la URL. */
  youtubeId: string;
  title: LocalizedString;
  topic: LocalizedString;
  /** Una o dos frases: van al JSON-LD VideoObject (SEO) y al aria-label del reproductor. */
  description: LocalizedString;
  /**
   * Fecha y hora de publicación en YouTube (ISO con zona). Un Short con fecha
   * futura está programado y es privado: la página lo oculta hasta que se
   * publica, para no enlazar a un vídeo que aún da error.
   */
  publishAt: string;
  durationSeconds: number;
}

export interface Guide {
  /** Ruta de la ficha (con barra final). */
  path: LocalizedString;
  title: LocalizedString;
  /** Una o dos frases para la tarjeta del índice /guias. */
  summary: LocalizedString;
  /** Portada 720×900 en public/guias/ cuando la guía tiene edición en PDF. */
  cover?: string;
  pages?: number;
  /** Etiqueta de formato mostrada en tarjetas editoriales sin PDF. */
  badge?: LocalizedString;
  /** Pilar temático para agrupar el índice cuando supera las guías con portada. */
  pillar?: 'arquitectura' | 'multiagente' | 'cloud' | 'opensource' | 'gobierno';
  /** Fecha de publicación (ISO yyyy-mm-dd). Ordena el índice, la más reciente primero. */
  datePublished: string;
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
