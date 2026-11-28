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
import { hierroSongs, type HierroSong, type HierroSource } from './hierroHispanoSongs.ts';
import { forjaSongs, europaSongs, europaEpigraphSource } from './hierroHispanoSongsDiscos.ts';
import albumCover from '../assets/hierro-hispano/la-reconquista-portada.webp';
import europaCover from '../assets/hierro-hispano/el-estandarte-de-empel.webp';

export interface HierroPillar {
  /** Clave semántica del icono; el SVG lo dibuja HierroIcon.astro. */
  icon: 'research' | 'music' | 'outreach';
  title: LocalizedString;
  description: LocalizedString;
}

export interface HierroAlbum {
  slug: string;
  /** Número del disco en numeración romana (I, II, III…). */
  number: string;
  /** Nombre propio, no se traduce. */
  title: string;
  /** Portada local. Opcional: si falta, el embed de Spotify ya muestra la suya. */
  cover?: ImageMetadata;
  /** Fecha de salida (AAAA-MM-DD), tal como figura en Spotify. */
  releaseDate?: string;
  /** Número de canciones del disco. */
  trackCount: number;
  /** Siglos que recorre el disco, para la tarjeta de la discografía. */
  era: LocalizedString;
  /** Cita que acompaña al disco (verso o lema). Es texto de la obra: no se traduce. */
  epigraph?: string;
  /** De dónde sale la cita. */
  epigraphSource?: HierroSource;
  status: LocalizedString;
  /** URL del álbum en Spotify. El embed se deriva sustituyendo /album/ por /embed/album/. */
  spotifyUrl?: string;
  /** Texto editorial del álbum (párrafos). Marco: traducido ES/EN. */
  editorial: LocalizedString[];
  /** Fichas de canción. Vacío si aún no están documentadas. */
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
  /** Discografía en orden de salida. El primero ilustra el hero. */
  albums: HierroAlbum[];
  /** Siglos que abarca la obra entera (cifra del hero, en romanos). */
  centuries: string;
  /** Cabecera de la discografía: el acento va en degradado metálico. */
  discography: {
    lead: LocalizedString;
    accent: LocalizedString;
    text: LocalizedString;
  };
  /** Cinta de batallas bajo el hero. Todas salen en alguna canción. */
  battles: { name: LocalizedString; year: number }[];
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
    ctaPrimary: { es: 'Descubrir los discos', en: 'Discover the albums' },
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

  albums: [{
    slug: 'la-reconquista',
    number: 'I',
    title: 'La Reconquista',
    cover: albumCover,
    trackCount: hierroSongs.length,
    era: { es: 'Siglos VIII–XV', en: '8th–15th centuries' },
    status: { es: 'Ya disponible', en: 'Out now' },
    spotifyUrl: 'https://open.spotify.com/album/3FbCS28I8pGjLxllByCjLM',
    editorial: [
      {
        es: 'La Reconquista es un álbum conceptual que recorre algunos de los episodios, personajes y transformaciones más significativos ocurridos en la península ibérica entre los siglos VIII y XV.',
        en: 'La Reconquista is a concept album that travels through some of the most significant episodes, figures and transformations in the Iberian Peninsula between the 8th and 15th centuries.',
      },
      {
        es: 'El título recoge una denominación historiográfica muy conocida. El periodo que abarca —entre los siglos VIII y XV— fue largo y cambiante: coexistieron y se enfrentaron reinos cristianos, emiratos, califatos, taifas, órdenes militares, ciudades y linajes con intereses propios. Hubo conquistas y derrotas, y también pactos, vasallajes y alianzas que no siempre siguieron líneas religiosas.',
        en: 'The title takes a well-known historiographical label. The period it covers —between the 8th and 15th centuries— was long and shifting: Christian kingdoms, emirates, caliphates, taifas, military orders, cities and lineages coexisted and clashed, each with its own interests. There were conquests and defeats, and also pacts, vassalages and alliances that did not always follow religious lines.',
      },
      {
        es: 'Cada canción adopta una perspectiva narrativa propia. Algunas se apoyan en acontecimientos bien documentados; otras parten de crónicas redactadas mucho después de los hechos; y varias dialogan deliberadamente con leyendas que han condicionado nuestra memoria colectiva. Por ello, las páginas del álbum distinguen entre lo históricamente documentado, la tradición cronística o legendaria y la libertad poética empleada en la letra.',
        en: 'Each song takes its own narrative perspective. Some rest on well-documented events; others draw on chronicles written long after the fact; and several deliberately engage with legends that have shaped our collective memory. That is why the album distinguishes between what is historically documented, the chronicle or legendary tradition, and the poetic licence used in the lyrics.',
      },
      {
        es: 'La intención no es hacer un manual académico, sino utilizar el heavy metal como puerta de entrada a un periodo complejo, con su épica pero también con sus matices, sus dudas y sus consecuencias.',
        en: 'The aim is not to make an academic manual, but to use heavy metal as a gateway into a complex period —with its epic side, but also its nuances, its uncertainties and its consequences.',
      },
    ],
    songs: hierroSongs,
  },
  {
    slug: 'la-forja-de-un-imperio',
    number: 'II',
    title: 'La Forja de un Imperio',
    releaseDate: '2026-08-09',
    trackCount: 15,
    era: { es: 'Siglos XV–XVI', en: '15th–16th centuries' },
    status: { es: 'Ya disponible', en: 'Out now' },
    spotifyUrl: 'https://open.spotify.com/album/49fp7hLecZybyc0gFEdD1Y',
    editorial: [
      {
        es: "Quince canciones recorren la apertura de las rutas atlánticas, el encuentro entre pueblos y la formación de la Monarquía Hispánica en América. El viaje pasa por las alianzas de México y las fracturas del mundo andino, sigue hacia el Pacífico y el interior de Norteamérica y termina ante dos preguntas: quién paga el precio de la conquista y qué deja atrás quien ha gobernado un imperio.",
        en: 'Fifteen songs trace the opening of the Atlantic routes, the encounter between peoples and the making of the Hispanic Monarchy in the Americas. The journey runs through the alliances of Mexico and the fractures of the Andean world, heads on to the Pacific and the North American interior, and ends before two questions: who pays the price of conquest, and what someone who has ruled an empire leaves behind.',
      },
    ],
    songs: forjaSongs,
  },
  {
    slug: 'que-lo-cuente-europa',
    number: 'III',
    title: 'Que lo cuente Europa',
    cover: europaCover,
    epigraph: 'España mi natura,\nItalia mi ventura,\nFlandes mi sepultura.',
    epigraphSource: europaEpigraphSource,
    releaseDate: '2026-11-23',
    trackCount: 16,
    era: { es: 'Siglos XVI–XVII', en: '16th–17th centuries' },
    status: { es: 'Ya disponible', en: 'Out now' },
    spotifyUrl: 'https://open.spotify.com/album/1lc7wjp5ppMUGWDH0mbydY',
    editorial: [
      {
        es: "Dieciséis canciones recorren las campañas europeas de la Monarquía Hispánica, desde la Italia del Gran Capitán hasta Rocroi. El disco pasa por el Mediterráneo, los Alpes, los Países Bajos y el Atlántico. Junto al valor de los combatientes están la navegación, los caminos y la ingeniería que sostuvieron aquellas campañas, así como la memoria de quienes volvieron y de quienes quedaron en ellas.",
        en: 'Sixteen songs trace the European campaigns of the Hispanic Monarchy, from the Italy of the Great Captain to Rocroi. The album moves through the Mediterranean, the Alps, the Low Countries and the Atlantic. Alongside the courage of the soldiers stand the seamanship, the roads and the engineering that sustained those campaigns, and the memory of those who came back and those who stayed behind.',
      },
    ],
    songs: europaSongs,
  }],

  centuries: 'VIII–XVII',
  discography: {
    lead: { es: 'Tres discos,', en: 'Three albums,' },
    accent: { es: 'diez siglos', en: 'ten centuries' },
    text: {
      es: 'De Covadonga a Rocroi. Cada disco es un capítulo y cada canción, un episodio documentado.',
      en: 'From Covadonga to Rocroi. Each album is a chapter, and each song a documented episode.',
    },
  },
  battles: [
    { name: { es: 'Covadonga', en: 'Covadonga' }, year: 722 },
    { name: { es: 'Las Navas de Tolosa', en: 'Las Navas de Tolosa' }, year: 1212 },
    { name: { es: 'Granada', en: 'Granada' }, year: 1492 },
    { name: { es: 'Tenochtitlan', en: 'Tenochtitlan' }, year: 1521 },
    { name: { es: 'Pavía', en: 'Pavia' }, year: 1525 },
    { name: { es: 'Lepanto', en: 'Lepanto' }, year: 1571 },
    { name: { es: 'Empel', en: 'Empel' }, year: 1585 },
    { name: { es: 'Rocroi', en: 'Rocroi' }, year: 1643 },
  ],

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
    { es: 'Apple Music y YouTube Music', en: 'Apple Music and YouTube Music' },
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
