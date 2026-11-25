// portfolio/src/data/hierroHispanoSongs.ts
//
// Las 13 canciones de «La Reconquista» (Hierro Hispano). Fuente: el documento
// editorial del proyecto (Proyecto Cultural/hierro-hispano-historias-web.md).
//
// Idioma: los campos CORTOS (periodo, episodio, fecha) son LocalizedString y se
// traducen. Las HISTORIAS largas y las fuentes van en español en ambas versiones
// del sitio — igual que los títulos/resúmenes de los artículos del blog, que se
// listan en español también en /en/articles. Es contenido de divulgación
// histórica, no marco de UI.
//
// Las imágenes son WebP optimizadas (sharp, 480px) en src/assets/hierro-hispano/;
// se renderizan con <Image> de astro:assets (lazy + width/height, sin CLS).

import type { ImageMetadata } from 'astro';
import type { LocalizedString } from '../types';

import imgRoca from '../assets/hierro-hispano/la-roca-no-se-rinde.webp';
import imgCorona from '../assets/hierro-hispano/corona-de-piedra.webp';
import imgCumbres from '../assets/hierro-hispano/mas-alla-de-las-cumbres.webp';
import imgCiudad from '../assets/hierro-hispano/alza-la-ciudad.webp';
import imgOccidente from '../assets/hierro-hispano/camino-de-occidente.webp';
import imgCampanas from '../assets/hierro-hispano/cuando-callaron-las-campanas.webp';
import imgSenor from '../assets/hierro-hispano/senor-sin-corona.webp';
import imgCruz from '../assets/hierro-hispano/la-cruz-de-la-espada.webp';
import imgTres from '../assets/hierro-hispano/tres-coronas.webp';
import imgDos from '../assets/hierro-hispano/bajo-dos-coronas.webp';
import imgMar from '../assets/hierro-hispano/la-corona-hacia-el-mar.webp';
import imgLlaves from '../assets/hierro-hispano/las-llaves-de-granada.webp';
import imgTormenta from '../assets/hierro-hispano/mas-fuertes-que-la-tormenta.webp';

/** Fuente: texto plano o enlace con etiqueta. */
export type HierroSource = string | { label: string; url: string };

export interface HierroSong {
  track: number;
  slug: string;
  /** Nombre propio, no se traduce. */
  title: string;
  /** Portada propia de la canción. Opcional: los discos II y III no la tienen. */
  image?: ImageMetadata;
  period: LocalizedString;
  episode: LocalizedString;
  /** Fecha o cronología de referencia (corta). */
  referenceDate: LocalizedString;
  /** Prosa larga en español ("La historia detrás de la canción"). Párrafos con \n\n. */
  history: string;
  /** Encabezado del bloque secundario (varía por canción). Español. */
  notesHeading: string;
  /** Prosa secundaria en español (hechos, crónica, leyenda, debate...). Párrafos con \n\n. */
  notes: string;
  /** Fuentes de referencia (español). */
  sources: HierroSource[];
  /** Solo la pista 1 tiene fragmento de letra aportado; el resto llega con el álbum. */
  featuredLyrics?: string;
  spotifyUrl?: string;
  youtubeUrl?: string;
  appleMusicUrl?: string;
}

export const hierroSongs: HierroSong[] = [
  {
    track: 1,
    slug: 'la-roca-no-se-rinde',
    title: 'La Roca No Se Rinde',
    image: imgRoca,
    period: { es: 'Comienzos del siglo VIII', en: 'Early 8th century' },
    episode: { es: 'Pelayo y Covadonga', en: 'Pelayo and Covadonga' },
    referenceDate: { es: 'Tradicionalmente, 722', en: 'Traditionally, 722' },
    history:
      'Tras la conquista omeya del reino visigodo iniciada en 711, gran parte de la península quedó sometida a nuevas autoridades. En las montañas del norte surgieron focos de resistencia cuya escala y naturaleza conocemos de manera incompleta. La figura asociada al origen del poder asturiano es Pelayo, presentado por las crónicas como el dirigente de un grupo rebelde refugiado en torno al monte Auseva y la cueva de Covadonga.\n\nEl enfrentamiento de Covadonga suele fecharse hacia 722. Probablemente fue una acción militar reducida en comparación con las grandes batallas posteriores, pero adquirió una enorme importancia simbólica. La supervivencia del grupo dirigido por Pelayo permitió consolidar un núcleo político estable en Asturias, del que nacería una dinastía y un reino con capacidad de continuidad.\n\nLa resistencia se apoyó en el terreno: montañas, barrancos y una fuerza reducida frente a un contingente mayor. Su relevancia histórica no reside en el tamaño del combate, sino en que aquel núcleo consiguió sobrevivir y dar origen a un poder político duradero en Asturias.',
    notesHeading: 'Hechos, crónica y leyenda',
    notes:
      'Los relatos detallados proceden principalmente de la Crónica Albeldense y de las versiones Rotense y A Sebastián de la Crónica de Alfonso III, redactadas a finales del siglo IX, aproximadamente siglo y medio después de los hechos. En ellas aparecen Pelayo, el monte Auseva, la cueva, Alkama y el obispo Oppa.\n\nLas cifras gigantescas de combatientes y muertos, los proyectiles que regresan milagrosamente contra los atacantes y el derrumbamiento providencial de una montaña pertenecen a la construcción épica y religiosa del relato. El texto conserva la atmósfera de esas crónicas, pero evita presentar sus números y milagros como hechos comprobados.',
    sources: [
      'Crónica Albeldense.',
      'Crónica de Alfonso III, versiones Rotense y A Sebastián.',
      'Real Academia de la Historia: biografía de Pelayo.',
      'Estudios historiográficos sobre los orígenes del Reino de Asturias.',
    ],
    featuredLyrics: 'Éramos pocos frente al mundo,\npero aprendimos a luchar.',
  },
  {
    track: 2,
    slug: 'corona-de-piedra',
    title: 'Corona de Piedra',
    image: imgCorona,
    period: { es: 'Primera mitad del siglo VIII', en: 'First half of the 8th century' },
    episode: { es: 'Consolidación del liderazgo de Pelayo', en: "Consolidation of Pelayo's leadership" },
    referenceDate: { es: 'c. 718/722–737', en: 'c. 718/722–737' },
    history:
      'Covadonga no habría tenido una gran consecuencia histórica si la resistencia se hubiese disuelto inmediatamente después. La segunda canción se centra, por tanto, en la transformación de un caudillo rebelde en cabeza de un poder político con continuidad.\n\nLas fuentes posteriores presentan a Pelayo como elegido por los astures y lo integran en la antigua élite visigoda. Sin embargo, su origen exacto y su posición antes de la rebelión siguen siendo discutidos. La genealogía que lo convierte en heredero natural del reino de Toledo pudo servir a los cronistas del siglo IX para legitimar a la monarquía asturiana como continuadora de un orden anterior.\n\nLa corte inicial se asocia tradicionalmente a Cangas de Onís. No se trataba de una capital monumental, sino de un centro de poder adaptado a un territorio montañoso, con recursos limitados y una autoridad que dependía de alianzas personales, comunidades locales y capacidad militar.\n\nEl poder de aquella etapa no descansaba en palacios ni en grandes ciudades, sino en la capacidad de mantener unido el territorio, proteger a sus seguidores y asegurar la continuidad tras la muerte del fundador.',
    notesHeading: 'Hechos, crónica y leyenda',
    notes:
      'La existencia de Pelayo como primer dirigente de la serie regia asturiana es aceptada, aunque casi todo lo que sabemos sobre su biografía procede de textos tardíos. La denominación exacta de su cargo durante su vida tampoco puede reconstruirse con total seguridad.\n\nA su muerte, hacia 737, fue sucedido por su hijo Favila. Esta sucesión constituye el elemento central de la canción: la rebelión había dejado de ser un episodio aislado y comenzaba a comportarse como una monarquía hereditaria.',
    sources: [
      'Crónica Albeldense.',
      'Crónica de Alfonso III.',
      'Real Academia de la Historia: Pelayo.',
      'Estudios sobre la construcción de la memoria neogótica de la monarquía asturiana.',
    ],
  },
  {
    track: 3,
    slug: 'mas-alla-de-las-cumbres',
    title: 'Más Allá de las Cumbres',
    image: imgCumbres,
    period: { es: 'Siglo VIII', en: '8th century' },
    episode: { es: 'Reinado de Alfonso I', en: 'Reign of Alfonso I' },
    referenceDate: { es: 'Reinado: 739–757', en: 'Reign: 739–757' },
    history:
      'Alfonso I llegó al poder tras la muerte de Favila. Estaba casado con Ermesinda, hija de Pelayo, y su reinado marca el paso desde un pequeño núcleo montañoso hacia una formación política con mayor alcance territorial.\n\nLas crónicas le atribuyen campañas por Galicia, la cuenca del Duero y numerosas ciudades del noroeste y la meseta. Entre los lugares mencionados aparecen Lugo, Astorga, León, Braga y otros centros que habrían sido atacados, ocupados o incorporados a la esfera asturiana. Aunque no todos los detalles pueden verificarse, el reinado refleja una ampliación efectiva de la influencia del reino.\n\nAquella expansión no fue una conquista instantánea de un territorio vacío. Las campañas medievales podían consistir en incursiones, destrucción de defensas, traslado de población, obtención de botín, sometimiento de comunidades o creación de zonas de influencia inestables.\n\nMarca un cambio de etapa: la montaña había protegido al primer núcleo asturiano, pero su continuidad exigía ahora controlar valles, pasos, comunidades y recursos situados más allá de sus límites iniciales.',
    notesHeading: 'Hechos, crónica y debate historiográfico',
    notes:
      'Durante mucho tiempo se interpretó que Alfonso I había creado un gran "desierto estratégico" en el valle del Duero, despoblando completamente una extensa franja para dificultar los ataques desde al-Ándalus. La arqueología y la historiografía moderna han cuestionado una lectura tan literal: la densidad de población pudo disminuir en algunas zonas, pero no se produjo necesariamente un vacío humano absoluto.\n\nLa frontera fue un espacio habitado, cambiante y difícil de controlar, no una línea trazada de una vez para siempre.',
    sources: [
      'Crónica Albeldense.',
      'Crónica de Alfonso III.',
      'Real Academia de la Historia: Alfonso I.',
      'Estudios arqueológicos e historiográficos sobre el poblamiento del valle del Duero.',
    ],
  },
  {
    track: 4,
    slug: 'alza-la-ciudad',
    title: 'Alza la Ciudad',
    image: imgCiudad,
    period: { es: 'Finales del siglo VIII y primera mitad del IX', en: 'Late 8th and first half of the 9th century' },
    episode: { es: 'Alfonso II y la consolidación de Oviedo', en: 'Alfonso II and the consolidation of Oviedo' },
    referenceDate: { es: 'Reinado: 791–842', en: 'Reign: 791–842' },
    history:
      'Alfonso II heredó un reino que ya había sobrevivido varias generaciones, pero que todavía necesitaba una estructura política, religiosa y administrativa más sólida. Su largo reinado convirtió a Oviedo en el principal centro de la monarquía asturiana.\n\nEl monarca atravesó también una crisis interna. Fue apartado del trono y recluido durante un tiempo en un monasterio, antes de recuperar el poder. Ese episodio muestra a un rey consciente de que la corona podía perderse y de que la estabilidad dependía de algo más que la fuerza personal.\n\nEn Oviedo se impulsaron iglesias, edificios palatinos, espacios de gobierno y una corte capaz de producir documentos y memoria. La Crónica Albeldense afirma que Alfonso II estableció allí el orden de la Iglesia y del palacio siguiendo el modelo de Toledo. Esa frase expresa la voluntad de conectar el reino asturiano con el prestigio político y religioso de la antigua capital visigoda.\n\nEn esa etapa no solo se levantaron caminos, templos, autoridades y leyes: también se elaboró un relato sobre el origen del reino y la legitimidad de su poder, conectándolo con la tradición visigoda.',
    notesHeading: 'Hechos, crónica y matices',
    notes:
      'Oviedo se consolidó como sede regia durante el reinado de Alfonso II, aunque no todos los edificios que la tradición le atribuye pertenecen realmente a su época. La arqueología ha obligado a revisar algunas identificaciones posteriores.\n\nEl diploma de 812 relacionado con San Salvador de Oviedo constituye un testimonio fundamental de la ideología regia: presenta la historia asturiana como una recuperación cristiana después de la caída del reino visigodo. Esa voluntad de memoria no implica que existiera una continuidad institucional perfecta entre Toledo y Oviedo.',
    sources: [
      'Crónica Albeldense.',
      'Crónica de Alfonso III.',
      'Diploma de Alfonso II para San Salvador de Oviedo, 812.',
      'Real Academia de la Historia: Alfonso II.',
      'Estudios arqueológicos sobre el conjunto palatino y religioso de Oviedo.',
    ],
  },
  {
    track: 5,
    slug: 'camino-de-occidente',
    title: 'Camino de Occidente',
    image: imgOccidente,
    period: { es: 'Primeras décadas del siglo IX', en: 'First decades of the 9th century' },
    episode: { es: 'La Inventio de Compostela y los primeros peregrinos', en: 'The Compostela Inventio and the first pilgrims' },
    referenceDate: { es: 'c. 820–830', en: 'c. 820–830' },
    history:
      'Durante el reinado de Alfonso II se produjo un acontecimiento que transformaría el noroeste peninsular: el descubrimiento de un sepulcro identificado como el del apóstol Santiago.\n\nLa tradición sitúa el hallazgo durante el episcopado de Teodomiro de Iria Flavia. Un ermitaño llamado Pelayo habría observado luces extraordinarias sobre un lugar boscoso, y el obispo habría reconocido allí una antigua tumba. La noticia llegó a Alfonso II, quien promovió un primer santuario y vinculó el nuevo centro religioso con la monarquía asturiana.\n\nA partir de aquella fundación se desarrolló Compostela. Con el tiempo, la peregrinación jacobea conectó los reinos peninsulares con rutas, monasterios, ciudades y viajeros procedentes de buena parte de Europa. El Camino no nació completamente formado: fue una red progresiva de sendas, hospitales, puentes y centros religiosos construida durante generaciones.\n\nEn su origen, antes de convertirse en emblema militar —el Santiago Matamoros es una imagen posterior—, el culto jacobeo fue para los peregrinos una tumba, una promesa espiritual y un destino situado en el extremo occidental de la península.',
    notesHeading: 'Hechos, tradición y arqueología',
    notes:
      'La existencia histórica del obispo Teodomiro está respaldada por su lápida funeraria, fechada en 847. También existía en el lugar un mausoleo antiguo sobre el que se desarrolló el culto.\n\nLa narración de las luces, el "campo de estrellas" y otros detalles milagrosos se fijó en textos posteriores. No es posible demostrar arqueológicamente la identidad apostólica de los restos; lo históricamente indiscutible es la aparición de un culto de enorme influencia política, religiosa, urbana y cultural.',
    sources: [
      'Tradición de la Inventio compostelana.',
      'Lápida del obispo Teodomiro.',
      'Catedral de Santiago: historia del santuario y de la ciudad.',
      'Estudios arqueológicos sobre el mausoleo y las primeras basílicas.',
      'Fuentes medievales sobre el desarrollo de la peregrinación.',
    ],
  },
  {
    track: 6,
    slug: 'cuando-callaron-las-campanas',
    title: 'Cuando Callaron las Campanas',
    image: imgCampanas,
    period: { es: 'Finales del siglo X', en: 'Late 10th century' },
    episode: { es: 'Campaña de Almanzor contra Compostela', en: "Almanzor's campaign against Compostela" },
    referenceDate: { es: '997', en: '997' },
    history:
      'A finales del siglo X, Almanzor se había convertido en el gobernante efectivo del Califato de Córdoba durante el califato nominal de Hisham II. Su autoridad se sostuvo, entre otros medios, mediante numerosas campañas militares que reforzaban su prestigio político.\n\nEn 997 dirigió una expedición contra Santiago de Compostela. El ataque tenía un enorme valor propagandístico: el santuario era ya uno de los principales símbolos religiosos de los reinos cristianos del norte. La campaña pudo relacionarse también con la negativa del rey Vermudo II a mantener determinados acuerdos o tributos.\n\nEl obispo Pedro de Mezonzo ordenó evacuar la ciudad ante la imposibilidad de defenderla. Las tropas de Almanzor entraron en Compostela y destruyeron la basílica. Las campanas fueron trasladadas a Córdoba como botín y como demostración pública de victoria.\n\nTras el ataque quedaron un templo quemado, una ciudad evacuada y unas campanas trasladadas a Córdoba. El culto, sin embargo, se reconstruyó y los peregrinos regresaron.',
    notesHeading: 'Aliados cristianos en la campaña',
    notes:
      'Las fuentes señalan que en la expedición participaron también aliados cristianos de Almanzor. Las lealtades de la época dependían de pactos, tributos y rivalidades dinásticas, y no solo de la religión.\n\nLa preservación deliberada del sepulcro apostólico forma parte de la tradición cronística. Del mismo modo, el posterior regreso de las campanas desde Córdoba durante el reinado de Fernando III posee una fuerte dimensión simbólica, aunque los detalles materiales de ese viaje son difíciles de verificar.',
    sources: [
      'Fuentes árabes y cristianas sobre la campaña de 997.',
      'Real Academia de la Historia: campaña de Almanzor contra Compostela.',
      'Catedral de Santiago: historia del santuario y memoria del ataque.',
      'Estudios sobre Almanzor y la política del Califato de Córdoba.',
    ],
  },
  {
    track: 7,
    slug: 'senor-sin-corona',
    title: 'Señor sin Corona',
    image: imgSenor,
    period: { es: 'Segunda mitad del siglo XI', en: 'Second half of the 11th century' },
    episode: { es: 'Rodrigo Díaz de Vivar, el Cid', en: 'Rodrigo Díaz de Vivar, El Cid' },
    referenceDate: { es: 'Destierro c. 1081; Valencia, 1094; muerte, 1099', en: 'Exile c. 1081; Valencia, 1094; death, 1099' },
    history:
      'Rodrigo Díaz de Vivar fue un aristócrata castellano y jefe militar cuya vida transcurrió en una frontera política extraordinariamente cambiante. Tras perder el favor de Alfonso VI, salió al destierro y se puso al servicio de los gobernantes musulmanes de la taifa de Zaragoza.\n\nEse servicio no era excepcional en su tiempo: caballeros cristianos combatían para señores musulmanes y a la inversa, y las alianzas podían enfrentar a correligionarios o unir temporalmente a poderes de distinta confesión. Rodrigo luchó contra ejércitos cristianos y musulmanes según las circunstancias políticas y los compromisos adquiridos.\n\nTras un segundo destierro, Rodrigo actuó con creciente autonomía en Levante. Sometió territorios al pago de tributos y conquistó Valencia en junio de 1094. Pocos meses después derrotó a un ejército almorávide en la batalla de Cuarte, asegurando temporalmente su dominio.\n\nEn un documento de 1098 aparece como princeps Rodericus Campidoctor. La expresión refleja la posición extraordinaria alcanzada por un hombre sin ascendencia real que gobernaba un territorio propio: señor y príncipe de hecho, sin corona heredada.',
    notesHeading: 'El hombre y el personaje literario',
    notes:
      'El Cantar de mio Cid, compuesto probablemente a comienzos del siglo XIII, convirtió la vida de Rodrigo en una historia sobre el destierro, la honra perdida y su recuperación. El poema parte de un personaje histórico, pero reorganiza acontecimientos e incorpora episodios y figuras literarias.\n\nLa Jura de Santa Gadea, la victoria después de muerto y muchas imágenes populares pertenecen a tradiciones posteriores. Conviene distinguir al Rodrigo histórico del Cid literario que pervivió en la memoria.',
    sources: [
      'Documentación medieval relacionada con Rodrigo Díaz.',
      'Cantar de mio Cid y manuscrito conservado en la Biblioteca Nacional de España.',
      'Real Academia de la Historia y estudios sobre el Cid histórico.',
      'Museo del Ejército: batalla de Cuarte.',
      'Consorcio Camino del Cid.',
    ],
  },
  {
    track: 8,
    slug: 'la-cruz-de-la-espada',
    title: 'La Cruz de la Espada',
    image: imgCruz,
    period: { es: 'Segunda mitad del siglo XII', en: 'Second half of the 12th century' },
    episode: { es: 'Nacimiento de la Orden de Santiago', en: 'Birth of the Order of Santiago' },
    referenceDate: { es: '1170–1175', en: '1170–1175' },
    history:
      'La Orden de Santiago surgió en un contexto de frontera. En torno a 1170, un grupo de caballeros vinculado a la defensa de Cáceres se organizó bajo el liderazgo de Pedro Fernández. Inicialmente fueron conocidos como los freiles o caballeros de Cáceres.\n\nEn 1171 establecieron un acuerdo con el arzobispo de Santiago, lo que reforzó su vinculación con el apóstol. En 1174, Alfonso VIII de Castilla y Leonor Plantagenet entregaron a la Orden el castillo y la villa de Uclés. La fortaleza se convirtió en uno de sus centros principales. En 1175, el papa Alejandro III aprobó la institución y su regla.\n\nLa Orden combinaba una disciplina religiosa con funciones militares. Sus miembros combatieron en la frontera y participaron en campañas de expansión, pero la institución desarrolló también encomiendas, hospitales y espacios de asistencia.\n\nEsa doble condición, religiosa y militar, define a la Orden en sus primeras décadas.',
    notesHeading: 'La Orden y el Camino de Santiago',
    notes:
      'Es frecuente afirmar de manera simplificada que la Orden nació exclusivamente para proteger todo el Camino. Su origen inmediato está mucho más relacionado con la guerra de frontera y la defensa de plazas estratégicas. Sin embargo, su identidad santiaguista y su red de posesiones sí dieron lugar a actividades documentadas de acogida, protección y asistencia a peregrinos.\n\nLa protección y la asistencia a los peregrinos no dependieron solo de la Orden: participaron también monasterios, ciudades, hospitales, cofradías, reyes y otras órdenes.',
    sources: [
      'Archivo Histórico Nacional y PARES: Tumbo Menor de Castilla.',
      'Donación de Uclés a la Orden de Santiago, 9 de enero de 1174.',
      'Documentación pontificia sobre la aprobación de la Orden.',
      'Ministerio de Cultura: historia de la Orden de Santiago y Uclés.',
      'Estudios sobre hospitales y encomiendas santiaguistas.',
    ],
  },
  {
    track: 9,
    slug: 'tres-coronas',
    title: 'Tres Coronas',
    image: imgTres,
    period: { es: 'Comienzos del siglo XIII', en: 'Early 13th century' },
    episode: { es: 'Batalla de Las Navas de Tolosa', en: 'Battle of Las Navas de Tolosa' },
    referenceDate: { es: '16 de julio de 1212', en: '16 July 1212' },
    history:
      'En 1195, Alfonso VIII de Castilla había sufrido una grave derrota frente a los almohades en Alarcos. Diecisiete años después organizó una nueva campaña, respaldada como cruzada por el papa Inocencio III.\n\nJunto al rey castellano participaron Pedro II de Aragón y Sancho VII de Navarra. También acudieron órdenes militares, nobles, contingentes urbanos y combatientes de otros territorios. La cooperación no significaba que existiera un único reino ni un "ejército español" en el sentido moderno: eran poderes distintos que compartían un enemigo y un objetivo militar.\n\nDespués de atravesar Sierra Morena, los ejércitos se enfrentaron en las Navas de Tolosa, batalla conocida también como al-Uqab o del Muradal. La victoria cristiana debilitó la posición almohade en la península y modificó el equilibrio estratégico de la frontera, aunque no puso fin de manera inmediata a al-Ándalus.\n\nLas tres coronas —Castilla, Aragón y Navarra— representan una alianza excepcional: tres poderes distintos que combatieron juntos sin fundirse en uno solo.',
    notesHeading: 'Las cadenas de Navarra',
    notes:
      'La tradición cuenta que Sancho VII rompió las cadenas que protegían la tienda del califa almohade y que aquellas cadenas pasaron al escudo de Navarra.\n\nEl prestigio del monarca por su participación está documentado, pero la historia de las cadenas se desarrolló posteriormente. Durante su reinado, Sancho utilizó como signo personal la figura de un águila.\n\nLas cifras de los ejércitos y las bajas ofrecidas por las crónicas son igualmente exageradas y contradictorias. La arqueología ha aportado materiales y una mejor comprensión del terreno, pero no permite recuperar un recuento exacto.',
    sources: [
      'Fuentes cristianas y andalusíes sobre Las Navas de Tolosa.',
      'Real Academia de la Historia: batalla del 16 de julio de 1212.',
      'Archivo Real y General de Navarra: Sancho VII, el águila y la leyenda de las cadenas.',
      'Estudios arqueológicos del campo de batalla.',
      'Investigaciones sobre Inocencio III y la campaña de 1212.',
    ],
  },
  {
    track: 10,
    slug: 'bajo-dos-coronas',
    title: 'Bajo Dos Coronas',
    image: imgDos,
    period: { es: 'Primera mitad del siglo XIII', en: 'First half of the 13th century' },
    episode: { es: 'Fernando III', en: 'Ferdinand III' },
    referenceDate: { es: 'Castilla, 1217; León, 1230; Sevilla, 1248', en: 'Castile, 1217; León, 1230; Seville, 1248' },
    history:
      'Fernando III recibió la Corona de Castilla en 1217. Su madre, Berenguela, había heredado los derechos al trono y renunció en favor de su hijo, desempeñando después un papel político esencial en la consolidación de su reinado.\n\nEn 1230 murió Alfonso IX de León. La sucesión podía provocar una guerra entre Fernando y sus hermanas Sancha y Dulce. El conflicto se resolvió mediante acuerdos negociados, tradicionalmente asociados a la Concordia de Benavente. Fernando quedó como rey de León y Castilla.\n\nAquello fue una unión dinástica, no la desaparición inmediata de ambos reinos dentro de un Estado uniforme. Castilla y León conservaron ordenamientos, instituciones, identidades y tradiciones propias, aunque desde entonces compartieron monarca de manera definitiva.\n\nFernando dirigió después una intensa expansión hacia el sur. Córdoba fue incorporada en 1236, Jaén en 1246 y Sevilla en 1248. En el asedio sevillano resultó fundamental la flota de Ramón de Bonifaz, que actuó sobre el Guadalquivir y cortó comunicaciones esenciales de la ciudad.',
    notesHeading: 'El regreso de las campanas',
    notes:
      'La tradición afirma que Fernando III encontró en Córdoba las campanas que Almanzor había llevado desde Compostela en 997 y ordenó devolverlas al santuario gallego.\n\nSu fuerza reside en la simetría: las campanas llevadas al sur como símbolo de victoria regresan más de dos siglos después. Es una memoria tradicional, no un traslado reconstruido con certeza documental en todos sus detalles.',
    sources: [
      'Documentación regia de Fernando III.',
      'Real Academia de la Historia: Fernando III.',
      'Fuentes sobre las sucesiones de Castilla y León.',
      'Fuentes sobre las conquistas de Córdoba, Jaén y Sevilla.',
      'Estudios sobre Ramón de Bonifaz y el asedio de Sevilla.',
      'Tradición compostelana sobre las campanas de Almanzor.',
    ],
  },
  {
    track: 11,
    slug: 'la-corona-hacia-el-mar',
    title: 'La Corona hacia el Mar',
    image: imgMar,
    period: { es: 'Siglo XIII', en: '13th century' },
    episode: { es: 'Jaime I de Aragón', en: 'James I of Aragon' },
    referenceDate: { es: 'Mallorca, 1229; Valencia, 1238', en: 'Mallorca, 1229; Valencia, 1238' },
    history:
      'Jaime I heredó siendo niño una Corona de Aragón atravesada por conflictos internos. Su largo reinado transformó profundamente el equilibrio político del Mediterráneo occidental.\n\nEn septiembre de 1229 partió una gran expedición desde puertos catalanes como Salou, Tarragona y Cambrils. Tras el desembarco en Mallorca, las tropas combatieron en Portopí y sitiaron Madina Mayurqa. La ciudad fue tomada el 31 de diciembre, aunque el control completo de la isla exigió campañas posteriores.\n\nLa conquista produjo reparto de tierras, cautiverio, muertes, desplazamientos y una profunda reorganización de la sociedad insular.\n\nAños después, Jaime I avanzó sobre Valencia. La posición de El Puig fue decisiva y la ciudad capituló en septiembre de 1238. El rey realizó su entrada solemne el 9 de octubre. Mallorca y Valencia no fueron tratadas simplemente como provincias anexadas a Aragón. Se organizaron como reinos con instituciones y ordenamientos propios dentro de una Corona compuesta por distintos territorios bajo un mismo soberano.',
    notesHeading: 'El rey que contó su propia historia',
    notes:
      'El Llibre dels fets es una crónica excepcional vinculada directamente a Jaime I y a su memoria de las conquistas. Su voz ofrece detalles personales, políticos y religiosos de enorme valor.\n\nEs, además, el relato del vencedor y un instrumento de legitimación: como toda crónica de este tipo, ofrece una versión parcial de los hechos.',
    sources: [
      'Llibre dels fets de Jaime I.',
      'Real Academia de la Historia: Jaime I.',
      'Documentación sobre las campañas de Mallorca y Valencia.',
      'Estudios sobre los repartimientos y las poblaciones vencidas.',
      'Historia institucional de los reinos de Mallorca y Valencia.',
    ],
  },
  {
    track: 12,
    slug: 'las-llaves-de-granada',
    title: 'Las Llaves de Granada',
    image: imgLlaves,
    period: { es: 'Finales del siglo XV', en: 'Late 15th century' },
    episode: { es: 'Final de la Guerra de Granada', en: 'End of the War of Granada' },
    referenceDate: { es: 'Capitulaciones, 1491; entrega, 2 de enero de 1492', en: 'Capitulations, 1491; surrender, 2 January 1492' },
    history:
      'La conquista del reino nazarí no se resolvió en una única batalla. Fue una guerra de aproximadamente diez años, desarrollada mediante campañas, asedios, negociaciones, crisis internas y la incorporación progresiva de fortalezas y ciudades.\n\nEn 1491, la situación de Granada era insostenible. Los Reyes Católicos habían establecido el campamento y ciudad de Santa Fe frente a la capital nazarí, mientras Boabdil negociaba las condiciones de la entrega.\n\nLas capitulaciones firmadas el 25 de noviembre establecieron garantías para la población musulmana: conservación de religión, mezquitas, propiedades, jueces y determinadas formas de autonomía. El 2 de enero de 1492 se produjo la entrega pactada de la Alhambra y de la ciudad mediante un ceremonial cuidadosamente organizado.\n\nLas llaves simbolizan el cambio de soberanía. Tras la entrega, Granada siguió siendo hogar de una numerosa población musulmana.',
    notesHeading: 'De las capitulaciones a los moriscos',
    notes:
      'Las capitulaciones de 1491 garantizaban a la población musulmana su religión, propiedades y autoridades. En 1502, una pragmática de la Corona de Castilla estableció la conversión al cristianismo o la salida del reino; la población que permaneció pasó a denominarse morisca. Las causas, el ritmo y el alcance de este proceso son objeto de estudio e interpretaciones historiográficas diversas.\n\nEl suspiro de Boabdil y la frase atribuida a su madre pertenecen a la tradición literaria posterior. No son necesarios para comprender la solemnidad de la entrega.',
    sources: [
      'Capitulaciones de Granada, 1491.',
      'Real Academia de la Historia: toma de posesión de Granada, 2 de enero de 1492.',
      'Estudios de la Universidad de Granada sobre las capitulaciones y la sociedad mudéjar.',
      'Fuentes castellanas y nazaríes sobre la Guerra de Granada.',
      'Investigaciones sobre la transición de mudéjares a moriscos.',
    ],
  },
  {
    track: 13,
    slug: 'mas-fuertes-que-la-tormenta',
    title: 'Más Fuertes que la Tormenta',
    image: imgTormenta,
    period: { es: 'Epílogo contemporáneo', en: 'Contemporary epilogue' },
    episode: { es: 'Reflexión artística sobre el conjunto del álbum', en: 'Artistic reflection on the album as a whole' },
    referenceDate: { es: '—', en: '—' },
    history:
      'Esta canción no reconstruye un acontecimiento medieval concreto. Es la voz del presente mirando el recorrido narrado por el álbum.\n\nDurante ocho siglos no existió una España idéntica a la actual avanzando bajo un único gobierno. Existieron reinos, condados, ciudades, comunidades y poderes con fronteras cambiantes. Combatieron entre sí, negociaron, se unieron, se dividieron y establecieron alianzas que no siempre siguieron líneas religiosas.\n\n«Más fuertes que la tormenta» reúne motivos de todo el disco: la roca de Covadonga, los caminos de Compostela, las coronas separadas, las ciudades levantadas, las campanas trasladadas, las alianzas entre poderes distintos, el mar y Granada.\n\nComo cierre, subraya un rasgo común a ese largo periodo: la capacidad de aquellas sociedades para reconstruirse tras conquistas, guerras, crisis dinásticas, hambre, desplazamientos y cambios de poder.',
    notesHeading: 'Sobre el término «Reconquista»',
    notes:
      '«Reconquista» es una categoría acuñada por la historiografía posterior. Resulta útil para nombrar un periodo largo, pero puede simplificar una realidad de fronteras móviles, pactos, treguas y conflictos internos dentro de cada bando. El álbum emplea el término por ser reconocible, sin presentar aquellos ocho siglos como un plan continuo ni inevitable.',
    sources: [
      'Síntesis de los episodios documentados en las doce pistas anteriores.',
      'Estudios historiográficos sobre el concepto moderno de "Reconquista".',
      'Investigaciones sobre la pluralidad política y social de la península medieval.',
      'Reflexión artística contemporánea del proyecto Hierro Hispano.',
    ],
  },
];
