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
import type { ImageMetadata } from 'astro';
import { hierroSongs, type HierroSong } from './hierroHispanoSongs.ts';
import albumCover from '../assets/hierro-hispano/la-reconquista-portada.webp';

export interface HierroPillar {
  /** Clave semántica del icono; el SVG lo dibuja HierroIcon.astro. */
  icon: 'research' | 'music' | 'outreach';
  title: LocalizedString;
  description: LocalizedString;
}

export interface HierroAlbum {
  slug: string;
  /** Nombre propio, no se traduce. */
  title: string;
  cover: ImageMetadata;
  status: LocalizedString;
  /** Texto editorial del álbum (párrafos). Marco: traducido ES/EN. */
  editorial: LocalizedString[];
  songs: HierroSong[];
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
  album: HierroAlbum;
  process: LocalizedString[];
  ai: {
    title: LocalizedString;
    body: LocalizedString[];
    /** Nota concreta sobre la creación (Suno, licencia, dirección humana). */
    creation: LocalizedString[];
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
    ctaPrimary: { es: 'Descubrir el álbum', en: 'Discover the album' },
    ctaSecondary: { es: 'Conocer el proyecto', en: 'About the project' },
  },

  about: [
    {
      es: 'Creé Hierro Hispano para convertir la Historia de España en una experiencia musical, visual y documental. Cada canción parte de fuentes históricas, separa los hechos contrastados de la tradición legendaria y transforma el relato en una composición de heavy metal, power metal o hard rock.',
      en: 'I created Hierro Hispano to turn the History of Spain into a musical, visual and documentary experience. Each song starts from historical sources, separates verified facts from legendary tradition, and turns the account into a heavy metal, power metal or hard rock composition.',
    },
    {
      es: 'Uso la inteligencia artificial como herramienta dentro de un proceso creativo que dirijo, documento y reviso. Mi objetivo no es generar canciones en serie, sino construir una obra coherente, rigurosa y reconocible.',
      en: 'I use artificial intelligence as a tool within a creative process that I direct, document and review. My goal is not to mass-produce songs, but to build a coherent, rigorous and recognisable body of work.',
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
        es: 'Acompaño cada canción con contexto histórico, fuentes, cronología y una explicación de sus elementos legendarios.',
        en: 'I pair each song with historical context, sources, a timeline and an explanation of its legendary elements.',
      },
    },
  ],

  album: {
    slug: 'la-reconquista',
    title: 'La Reconquista',
    cover: albumCover,
    status: { es: 'En proceso de distribución', en: 'In distribution' },
    editorial: [
      {
        es: 'La Reconquista es un álbum conceptual que recorre algunos de los episodios, personajes y transformaciones más significativos ocurridos en la península ibérica entre los siglos VIII y XV.',
        en: 'La Reconquista is a concept album that travels through some of the most significant episodes, figures and transformations in the Iberian Peninsula between the 8th and 15th centuries.',
      },
      {
        es: 'El título utiliza una denominación historiográfica ampliamente reconocible, pero el disco no presenta aquellos ocho siglos como una guerra continua, inevitable ni protagonizada por dos bloques inmóviles. Durante ese largo periodo coexistieron y compitieron reinos cristianos, emiratos, califatos, taifas, órdenes militares, ciudades, linajes y comunidades con intereses cambiantes. Hubo conquistas y derrotas, pero también pactos, vasallajes, alianzas entre personas de distinta religión, intercambios culturales y conflictos dentro de cada uno de los bandos.',
        en: 'The title uses a widely recognisable historiographical label, but the record does not present those eight centuries as a continuous, inevitable war fought by two immovable blocks. Throughout that long period, Christian kingdoms, emirates, caliphates, taifas, military orders, cities, lineages and communities coexisted and competed with shifting interests. There were conquests and defeats, but also pacts, vassalages, alliances between people of different faiths, cultural exchange and conflict within each side.',
      },
      {
        es: 'Cada canción adopta una perspectiva narrativa propia. Algunas se apoyan en acontecimientos bien documentados; otras parten de crónicas redactadas mucho después de los hechos; y varias dialogan deliberadamente con leyendas que han condicionado nuestra memoria colectiva. Por ello, las páginas del álbum distinguen entre lo históricamente documentado, la tradición cronística o legendaria y la libertad poética empleada en la letra.',
        en: 'Each song takes its own narrative perspective. Some rest on well-documented events; others draw on chronicles written long after the fact; and several deliberately engage with legends that have shaped our collective memory. That is why the album distinguishes between what is historically documented, the chronicle or legendary tradition, and the poetic licence used in the lyrics.',
      },
      {
        es: 'La intención no es convertir la música en un manual académico, sino utilizar el heavy metal como puerta de entrada a una historia compleja. La épica está presente, pero también la duda, las consecuencias de la guerra y la voz de quienes quedaron fuera de los relatos de los vencedores.',
        en: 'The aim is not to turn the music into an academic manual, but to use heavy metal as a gateway into a complex history. The epic is here, but so are doubt, the consequences of war, and the voices of those left out of the victors’ accounts.',
      },
    ],
    songs: hierroSongs,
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
        es: 'La inteligencia artificial forma parte de mi proceso de producción, pero no sustituye mi dirección creativa ni la investigación. Selecciono y contrasto las fuentes, escribo y reviso las letras de forma dirigida, y evalúo cada generación musical antes de que forme parte del proyecto.',
        en: 'Artificial intelligence is part of my production process, but it does not replace my creative direction or research. I select and cross-check the sources, I write and revise the lyrics in a directed way, and I evaluate every musical generation before it becomes part of the project.',
      },
    ],
    creation: [
      {
        es: 'Desarrollé las letras de La Reconquista mediante investigación, selección narrativa, escritura asistida por inteligencia artificial y revisión. Generé la música, las voces y la instrumentación con Suno bajo una licencia comercial activa. Creé las portadas con herramientas de generación de imágenes, dirigidas para mantener una identidad visual coherente.',
        en: 'I developed the lyrics of La Reconquista through research, narrative selection, AI-assisted writing and revision. I generated the music, vocals and instrumentation with Suno under an active commercial licence. I created the cover art with image-generation tools, art-directed to keep a coherent visual identity.',
      },
      {
        es: 'Uso la inteligencia artificial como herramienta de producción. La selección de temas, el enfoque histórico, la dirección artística, la revisión de las letras y la decisión final sobre cada canción son mías.',
        en: 'I use artificial intelligence as a production tool. The choice of themes, the historical approach, the artistic direction, the review of the lyrics and the final decision on each song are mine.',
      },
    ],
    note: {
      es: 'Las herramientas que empleo pueden variar según las necesidades de cada canción. Documentaré progresivamente mi metodología, mis decisiones creativas y las fuentes.',
      en: 'The tools I use may vary depending on the needs of each song. I will progressively document my methodology, my creative decisions and the sources.',
    },
  },

  comingSoon: [
    { es: 'Streaming (Spotify · Apple Music · YouTube Music)', en: 'Streaming (Spotify · Apple Music · YouTube Music)' },
    { es: 'Letras completas', en: 'Full lyrics' },
    { es: 'Videoclips', en: 'Music videos' },
    { es: 'Página propia por canción', en: 'A page for each song' },
  ],

  author: {
    es: 'Creé y dirijo Hierro Hispano. Soy Fernando Prada Gorge, AI Architect especializado en sistemas de IA generativa, agentes, RAG y soluciones sobre Microsoft Azure.',
    en: "I created and direct Hierro Hispano. I'm Fernando Prada Gorge, an AI Architect specialising in generative AI systems, agents, RAG and solutions on Microsoft Azure.",
  },

  cta: {
    title: {
      es: 'Historia, música e inteligencia artificial',
      en: 'History, music and artificial intelligence',
    },
    text: {
      es: 'Hierro Hispano es mi laboratorio creativo para explorar cómo la tecnología puede ayudar a divulgar el pasado sin sustituir el rigor, la autoría ni la mirada humana.',
      en: 'Hierro Hispano is my creative lab to explore how technology can help share the past without replacing rigour, authorship or the human eye.',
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
