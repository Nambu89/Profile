// portfolio/src/data/hierroHispano.ts
//
// Contenido de la sección «Hierro Hispano» (proyecto cultural: Historia de
// España convertida en heavy metal, con IA como herramienta de producción).
//
// Datos tipados con LocalizedString {es,en} para no mezclar contenido con
// presentación (mismo patrón que portfolio.ts). Los nombres propios —el nombre
// del proyecto, los títulos de canción, el título del álbum— NO se traducen: se
// mantienen en español porque son nombres propios de la obra. La letra
// destacada tampoco: es el texto real de la canción.
//
// URLs de audio/Spotify/YouTube e imágenes de portada quedan deliberadamente
// vacías: no hay activos reales todavía y no se inventan. La UI las trata como
// «preparadas para recibir» sin fingir funcionalidad.

import type { LocalizedString } from '../types';

export interface HierroPillar {
  /** Clave semántica del icono; el SVG lo dibuja HierroIcon.astro. */
  icon: 'research' | 'music' | 'outreach';
  title: LocalizedString;
  description: LocalizedString;
}

export interface HierroSong {
  slug: string;
  /** Nombre propio, no se traduce. */
  title: string;
  historicalEvent: LocalizedString;
  status: LocalizedString;
  description: LocalizedString;
  /** Letra real de la canción (español). Fragmento, no completa. */
  featuredLyrics: string;
  coverImage?: string;
  audioUrl?: string;
  spotifyUrl?: string;
  youtubeUrl?: string;
  publishedAt?: string;
}

export interface HierroAlbum {
  slug: string;
  /** Nombre propio, no se traduce. */
  title: string;
  status: LocalizedString;
  description: LocalizedString;
  /** Títulos de canción (nombres propios, español). Lista provisional. */
  tracklist: string[];
}

export interface HierroContent {
  name: string;
  descriptor: LocalizedString;
  tagline: LocalizedString;
  hero: {
    description: LocalizedString;
    ctaPrimary: LocalizedString;
    ctaSecondary: LocalizedString;
  };
  about: LocalizedString[];
  pillars: HierroPillar[];
  firstSong: HierroSong;
  album: HierroAlbum;
  process: LocalizedString[];
  ai: {
    title: LocalizedString;
    body: LocalizedString[];
    note: LocalizedString;
  };
  comingSoon: LocalizedString[];
  author: LocalizedString;
  cta: {
    title: LocalizedString;
    text: LocalizedString;
    button: LocalizedString;
  };
  /** Tarjeta de acceso desde la home (sección de proyectos). */
  homeTeaser: {
    eyebrow: LocalizedString;
    title: string;
    text: LocalizedString;
    cta: LocalizedString;
  };
}

export const hierroHispano: HierroContent = {
  name: 'Hierro Hispano',
  descriptor: {
    es: 'Música épica basada en la Historia de España',
    en: 'Epic music based on the History of Spain',
  },
  tagline: {
    es: 'La historia canta donde el acero habló.',
    en: 'History sings where steel once spoke.',
  },

  hero: {
    description: {
      es: 'Combino investigación histórica, heavy metal e inteligencia artificial para transformar crónicas, personajes y batallas en canciones.',
      en: 'I bring together historical research, heavy metal and artificial intelligence to turn chronicles, figures and battles into songs.',
    },
    ctaPrimary: { es: 'Descubrir el primer tema', en: 'Discover the first track' },
    ctaSecondary: { es: 'Conocer el proyecto', en: 'About the project' },
  },

  about: [
    {
      es: 'Hierro Hispano nace con el propósito de convertir la Historia de España en una experiencia musical, visual y documental. Cada canción parte de fuentes históricas, separa los hechos contrastados de la tradición legendaria y transforma el relato en una composición de heavy metal, power metal o hard rock.',
      en: 'Hierro Hispano was born to turn the History of Spain into a musical, visual and documentary experience. Each song starts from historical sources, separates verified facts from legendary tradition, and turns the account into a heavy metal, power metal or hard rock composition.',
    },
    {
      es: 'La inteligencia artificial se utiliza como herramienta dentro de un proceso creativo dirigido, documentado y revisado. El objetivo no es generar canciones en serie, sino construir una obra coherente, rigurosa y reconocible.',
      en: 'Artificial intelligence is used as a tool within a directed, documented and reviewed creative process. The goal is not to mass-produce songs, but to build a coherent, rigorous and recognisable body of work.',
    },
  ],

  pillars: [
    {
      icon: 'research',
      title: { es: 'Investigación histórica', en: 'Historical research' },
      description: {
        es: 'Crónicas, manuscritos, estudios académicos y fuentes documentales contrastadas.',
        en: 'Chronicles, manuscripts, academic studies and cross-checked documentary sources.',
      },
    },
    {
      icon: 'music',
      title: { es: 'Producción musical', en: 'Music production' },
      description: {
        es: 'Letras originales, dirección artística y generación musical mediante herramientas de IA.',
        en: 'Original lyrics, artistic direction and music generation through AI tools.',
      },
    },
    {
      icon: 'outreach',
      title: { es: 'Divulgación', en: 'Outreach' },
      description: {
        es: 'Cada canción irá acompañada de contexto histórico, fuentes, cronología y explicación de los elementos legendarios.',
        en: 'Each song will come with historical context, sources, a timeline and an explanation of its legendary elements.',
      },
    },
  ],

  firstSong: {
    slug: 'la-roca-no-se-rinde',
    title: 'La Roca No Se Rinde',
    historicalEvent: {
      es: 'Covadonga y el origen del Reino de Asturias.',
      en: 'Covadonga and the origin of the Kingdom of Asturias.',
    },
    status: { es: 'En producción', en: 'In production' },
    description: {
      es: 'Una canción inspirada en la tradición cronística de Covadonga, el monte Auseva y la resistencia encabezada por Pelayo. La obra diferencia deliberadamente el acontecimiento histórico de la construcción legendaria posterior.',
      en: 'A song inspired by the chronicle tradition of Covadonga, Mount Auseva and the resistance led by Pelayo. The work deliberately distinguishes the historical event from the legend built around it later.',
    },
    featuredLyrics: 'Éramos pocos frente al mundo,\npero aprendimos a luchar.',
  },

  album: {
    slug: 'la-reconquista',
    title: 'La Reconquista',
    status: { es: 'En desarrollo', en: 'In development' },
    description: {
      es: 'Un álbum conceptual que recorre ocho siglos a través de episodios y personajes clave. La lista de temas es provisional y puede cambiar durante la producción.',
      en: 'A concept album spanning eight centuries through key episodes and figures. The tracklist is provisional and may change during production.',
    },
    tracklist: [
      'La Roca No Se Rinde',
      'Pelayo',
      'El Reino de Asturias',
      'Almanzor',
      'El Cid',
      'Las Navas de Tolosa',
      'Fernando III',
      'Jaime I',
      'Granada 1492',
      'Ocho Siglos',
    ],
  },

  process: [
    { es: 'Fuentes históricas', en: 'Historical sources' },
    { es: 'Cronología', en: 'Timeline' },
    { es: 'Hechos y leyenda', en: 'Facts and legend' },
    { es: 'Letra', en: 'Lyrics' },
    { es: 'Dirección musical', en: 'Musical direction' },
    { es: 'Generación y selección', en: 'Generation and selection' },
    { es: 'Producción visual', en: 'Visual production' },
    { es: 'Publicación y divulgación', en: 'Release and outreach' },
  ],

  ai: {
    title: {
      es: 'Cómo utilizo la inteligencia artificial',
      en: 'How I use artificial intelligence',
    },
    body: [
      {
        es: 'La inteligencia artificial forma parte del proceso de producción, pero no sustituye la dirección creativa ni la investigación. Las fuentes se seleccionan y contrastan, las letras se escriben y revisan de forma dirigida, y cada generación musical se evalúa antes de formar parte del proyecto.',
        en: 'Artificial intelligence is part of the production process, but it does not replace creative direction or research. Sources are selected and cross-checked, lyrics are written and revised in a directed way, and every musical generation is evaluated before it becomes part of the project.',
      },
    ],
    note: {
      es: 'Las herramientas empleadas pueden variar según las necesidades de cada canción. El proyecto documentará progresivamente su metodología, decisiones creativas y fuentes.',
      en: 'The tools used may vary depending on the needs of each song. The project will progressively document its methodology, creative decisions and sources.',
    },
  },

  comingSoon: [
    { es: 'Canciones', en: 'Songs' },
    { es: 'Álbumes', en: 'Albums' },
    { es: 'Fuentes históricas', en: 'Historical sources' },
    { es: 'Detrás de la leyenda', en: 'Behind the legend' },
    { es: 'Proceso de creación', en: 'Creative process' },
    { es: 'Videoclips', en: 'Music videos' },
  ],

  author: {
    es: 'Hierro Hispano es un proyecto creado y dirigido por Fernando Prada Gorge, AI Architect especializado en sistemas de IA generativa, agentes, RAG y soluciones sobre Microsoft Azure.',
    en: 'Hierro Hispano is a project created and directed by Fernando Prada Gorge, an AI Architect specialising in generative AI systems, agents, RAG and solutions on Microsoft Azure.',
  },

  cta: {
    title: {
      es: 'Historia, música e inteligencia artificial',
      en: 'History, music and artificial intelligence',
    },
    text: {
      es: 'Hierro Hispano es un laboratorio creativo para explorar cómo la tecnología puede ayudar a divulgar el pasado sin sustituir el rigor, la autoría ni la mirada humana.',
      en: 'Hierro Hispano is a creative lab to explore how technology can help share the past without replacing rigour, authorship or the human eye.',
    },
    button: { es: 'Seguir la evolución del proyecto', en: 'Follow the project' },
  },

  homeTeaser: {
    eyebrow: { es: 'Proyecto cultural', en: 'Cultural project' },
    title: 'Hierro Hispano',
    text: {
      es: 'Música épica basada en la Historia de España: investigación histórica, heavy metal e inteligencia artificial.',
      en: 'Epic music based on the History of Spain: historical research, heavy metal and artificial intelligence.',
    },
    cta: { es: 'Explorar el proyecto', en: 'Explore the project' },
  },
};
