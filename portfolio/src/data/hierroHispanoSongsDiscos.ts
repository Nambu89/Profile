// portfolio/src/data/hierroHispanoSongsDiscos.ts
//
// Fichas de los discos II («La Forja de un Imperio») y III («Que lo cuente
// Europa»). GENERADO a partir del documento editorial de Fernando
// (Hierro-Hispano-fichas-discos-II-y-III.md, 25 nov 2026): el texto va tal cual.
//
// Mismo criterio de idioma que el disco I: periodo, episodio y fecha se
// traducen; la historia, los matices y las fuentes van en español en ambas
// versiones del sitio. Estas canciones no tienen imagen propia. Las intros
// de cada disco viven en hierroHispano.ts (editorial, ES/EN).

import type { HierroSong, HierroSource } from './hierroHispanoSongs.ts';

export const forjaSongs: HierroSong[] = [
  {
    "track": 1,
    "slug": "hacia-occidente",
    "title": "Hacia Occidente",
    "period": {
      "es": "Finales del siglo XV",
      "en": "Late 15th century"
    },
    "episode": {
      "es": "Primer viaje de Cristóbal Colón",
      "en": "Christopher Columbus's first voyage"
    },
    "referenceDate": {
      "es": "Agosto–octubre de 1492",
      "en": "August–October 1492"
    },
    "history": "La expedición salió de Palos, hizo escala en Canarias y cruzó el Atlántico en busca de una ruta occidental hacia Asia. El 12 de octubre llegó a Guanahaní, isla habitada a la que Colón dio el nombre de San Salvador. Para la tripulación, que aún interpretaba lo que veía a partir de su idea de Asia, el viaje tuvo un desenlace distinto del que imaginaba al zarpar.",
    "notesHeading": "Hechos y matices",
    "notes": "Las Capitulaciones de Santa Fe documentan el acuerdo con los Reyes Católicos y las mercedes prometidas a Colón. El encuentro abre una nueva etapa de contactos transatlánticos con sociedades que ya tenían sus propios nombres, territorios y redes de intercambio.",
    "sources": [
      {
        "label": "Archivo General de Indias, Capitulaciones de Santa Fe",
        "url": "https://pares.cultura.gob.es/ParesBusquedas20/catalogo/description/245187"
      },
      {
        "label": "Armada, primer viaje de Colón",
        "url": "https://armada.defensa.gob.es/archivo/mardigitalrevistas/boletinpensamiento/2006/20061.pdf"
      }
    ]
  },
  {
    "track": 2,
    "slug": "los-que-marcharon-con-cortes",
    "title": "Los que marcharon con Cortés",
    "period": {
      "es": "Comienzos del siglo XVI",
      "en": "Early 16th century"
    },
    "episode": {
      "es": "De la costa del Golfo a Tenochtitlan",
      "en": "From the Gulf coast to Tenochtitlan"
    },
    "referenceDate": {
      "es": "1519",
      "en": "1519"
    },
    "history": "Desde la costa, Hernán Cortés avanzó hacia el interior de México. Su expedición dependía de personas capaces de traducir, negociar y abrir rutas. Malintzin desempeñó un papel central como intérprete. En Tlaxcala hubo primero combate y después alianza. Quienes se sumaron a la marcha lo hicieron con sus propios objetivos, entre ellos cambiar su relación con el poder mexica.",
    "notesHeading": "Hechos y matices",
    "notes": "Las alianzas explican cómo una expedición pequeña pudo intervenir en un conflicto de esa escala. Las crónicas de los conquistadores son testimonios interesados. Leídas junto a los estudios sobre sus aliados, permiten recuperar parte de la iniciativa indígena.",
    "sources": [
      {
        "label": "Instituto de Historia y Cultura Militar, monográfico Hernán Cortés",
        "url": "https://publicaciones.defensa.gob.es/media/downloadable/files/links/r/h/rhm_extra_2_2020.pdf"
      },
      {
        "label": "CSIC, colección digital sobre la conquista de México",
        "url": "https://biblioteca.cchs.csic.es/digitalizacion_tnt/pdfs/386902.pdf"
      }
    ]
  },
  {
    "track": 3,
    "slug": "la-ciudad-sobre-el-lago",
    "title": "La Ciudad sobre el Lago",
    "period": {
      "es": "Conquista de México",
      "en": "Conquest of Mexico"
    },
    "episode": {
      "es": "Asedio de México-Tenochtitlan",
      "en": "Siege of Mexico-Tenochtitlan"
    },
    "referenceDate": {
      "es": "1521, con captura de Cuauhtémoc el 13 de agosto",
      "en": "1521, with Cuauhtémoc captured on 13 August"
    },
    "history": "Tenochtitlan ocupaba una posición lacustre que condicionó todo el asedio. Cortés y sus aliados avanzaron por las calzadas y emplearon bergantines para controlar el agua y apoyar a quienes luchaban en tierra. La captura de Cuauhtémoc puso fin a una resistencia que se había sostenido durante semanas.",
    "notesHeading": "Hechos y matices",
    "notes": "El episodio abarca dos escalas. La caída de la capital cambió el equilibrio político de la región y, para sus habitantes, supuso combate, hambre y destrucción. La coalición atacante incluía contingentes indígenas decisivos, mientras la defensa mexica se prolongó incluso con los accesos y suministros cortados.",
    "sources": [
      {
        "label": "Biblioteca Virtual de Defensa, La caída de Tenochtitlan",
        "url": "https://bibliotecavirtual.defensa.gob.es/BVMDefensa/es/consulta/registro.do?control=BMDB20220224161"
      },
      {
        "label": "Revista de Historia Naval, el papel de los bergantines",
        "url": "https://publicaciones.defensa.gob.es/media/downloadable/files/links/r/h/rhn_141.pdf"
      }
    ]
  },
  {
    "track": 4,
    "slug": "el-reino-del-sol",
    "title": "El Reino del Sol",
    "period": {
      "es": "Primera mitad del siglo XVI",
      "en": "First half of the 16th century"
    },
    "episode": {
      "es": "Guerra entre Huáscar y Atahualpa y captura de Atahualpa",
      "en": "War between Huáscar and Atahualpa, and the capture of Atahualpa"
    },
    "referenceDate": {
      "es": "1532–1533",
      "en": "1532–1533"
    },
    "history": "Cuando Francisco Pizarro llegó a Cajamarca, el Tahuantinsuyo acababa de atravesar una guerra dinástica. Atahualpa había vencido a su hermanastro Huáscar. El 16 de noviembre de 1532, los hombres de Pizarro apresaron a Atahualpa en la plaza de Cajamarca. Su ejecución al año siguiente agravó la ruptura del poder andino.",
    "notesHeading": "Hechos y matices",
    "notes": "Cajamarca fue un golpe decisivo dentro de un proceso que siguió abierto. Las rivalidades entre grupos andinos, sus alianzas y su resistencia posterior ayudan a explicar tanto la conquista como sus límites.",
    "sources": [
      {
        "label": "PARES, batalla de Cajamarca",
        "url": "https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/99665"
      },
      {
        "label": "PARES, Atahualpa",
        "url": "https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/116426"
      },
      {
        "label": "Real Academia de la Historia, Francisco Pizarro",
        "url": "https://historia-hispanica.rah.es/biografias/36098-francisco-pizarro-gonzalez"
      }
    ]
  },
  {
    "track": 5,
    "slug": "donde-termina-el-mundo",
    "title": "Donde Termina el Mundo",
    "period": {
      "es": "Primeras navegaciones hacia las Molucas",
      "en": "First voyages to the Moluccas"
    },
    "episode": {
      "es": "Primera circunnavegación de la Tierra",
      "en": "First circumnavigation of the Earth"
    },
    "referenceDate": {
      "es": "1519–1522",
      "en": "1519–1522"
    },
    "history": "La expedición de Fernando de Magallanes salió con cinco naves en busca de un paso occidental hacia las islas de las especias. Cruzó el estrecho que hoy lleva su nombre, atravesó el Pacífico y perdió a Magallanes en Mactán. Juan Sebastián Elcano condujo la *Victoria* de vuelta por el Índico y el cabo de Buena Esperanza. La nao llegó a Sanlúcar de Barrameda el 6 de septiembre de 1522.",
    "notesHeading": "Hechos y matices",
    "notes": "El propósito inicial era encontrar una ruta comercial a las Molucas. La travesía de regreso de la *Victoria* convirtió ese viaje en la primera circunnavegación documentada. La canción hace de ese cambio su arco narrativo: al otro lado del supuesto límite del mapa todavía quedaba medio mundo por recorrer.",
    "sources": [
      {
        "label": "Museo Naval, Magallanes, Elcano y la vuelta al mundo",
        "url": "https://armada.defensa.gob.es/ArmadaPortal/page/Portal/ArmadaEspannola/cienciaorgano/prefLang-es/01cienciamuseo--04exposiciones--03historico--04magallanes-es?showVolver=1"
      },
      {
        "label": "Armada, cronología de la llegada a Sanlúcar",
        "url": "https://armada.defensa.gob.es/ArmadaPortal/page/Portal/ArmadaEspannola/cienciaorgano/prefLang-es/01cienciamuseo--02museo--06prensa-museo-naval--01noticias--2017--02FEBRERO--NOBELESAUSTRALES-es"
      }
    ]
  },
  {
    "track": 6,
    "slug": "el-mar-de-hoces",
    "title": "El Mar de Hoces",
    "period": {
      "es": "Expediciones australes del siglo XVI",
      "en": "16th-century southern expeditions"
    },
    "episode": {
      "es": "La *San Lesmes* en la expedición de Loaísa",
      "en": "The *San Lesmes* in the Loaísa expedition"
    },
    "referenceDate": {
      "es": "1525–1526",
      "en": "1525–1526"
    },
    "history": "La *San Lesmes*, cuyo primer capitán fue Francisco de Hoces, salió con la armada de García Jofre de Loaísa hacia las Molucas. En las proximidades del estrecho de Magallanes, el mal tiempo dispersó los barcos. El testimonio de Andrés de Urdaneta sitúa a la nave muy al sur, en aguas donde sus tripulantes creyeron avistar el final de la tierra.",
    "notesHeading": "Hechos y matices",
    "notes": "La derrota exacta y quién mandaba la nave en cada temporal requieren cautela. El Instituto de Historia y Cultura Naval señala que Diego Alonso de Solís relevó a Hoces y que la *San Lesmes* se perdió de vista después en el Pacífico. La navegación austral dio pie al nombre «mar de Hoces» en la tradición geográfica española.",
    "sources": [
      {
        "label": "Armada, navegación de Francisco de Hoces y la San Lesmes",
        "url": "https://armada.defensa.gob.es/ArmadaPortal/page/Portal/ArmadaEspannola/cienciaorgano/prefLang-es/02cienciaihcn--10navegaciones--14expfranciscodehoces"
      },
      {
        "label": "Cuadernos del Instituto de Historia y Cultura Naval, expedición de Loaísa",
        "url": "https://armada.defensa.gob.es/archivo/mardigitalrevistas/cuadernosihcn/86cuaderno/Cuaderno86Cap04.pdf"
      }
    ]
  },
  {
    "track": 7,
    "slug": "piedra-tinta-y-lengua",
    "title": "Piedra, Tinta y Lengua",
    "period": {
      "es": "Siglo XVI",
      "en": "16th century"
    },
    "episode": {
      "es": "Construcción, enseñanza y escritura en la América virreinal",
      "en": "Building, teaching and writing in viceregal America"
    },
    "referenceDate": {
      "es": "1551 como referencia para las fundaciones universitarias",
      "en": "1551 as the reference for the university foundations"
    },
    "history": "La piedra remite a iglesias, conventos y edificios de enseñanza. La tinta, a las gramáticas y vocabularios que acompañaron la evangelización. La lengua, al trabajo que hizo posible escribir obras en idiomas como el náhuatl. Frailes, escribanos y colaboradores indígenas participaron en esa labor. La fundación de universidades, como la de México en 1551, añadió instituciones duraderas a un mundo en transformación.",
    "notesHeading": "Hechos y matices",
    "notes": "Las gramáticas fijaron por escrito lenguas y saberes que hoy podemos estudiar gracias a esos textos. Se produjeron en un contexto de evangelización y poder colonial. La aportación de hablantes, intérpretes y autores indígenas forma parte de esa historia.",
    "sources": [
      {
        "label": "Instituto Cervantes, El español en México",
        "url": "https://cvc.cervantes.es/lengua/anuario/anuario_24/el_espanol_en_el_mundo_anuario_instituto_cervantes_2024.pdf"
      },
      {
        "label": "PARES, Universidad de México",
        "url": "https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/109059"
      }
    ]
  },
  {
    "track": 8,
    "slug": "la-tierra-florida",
    "title": "La Tierra Florida",
    "period": {
      "es": "Primer tercio del siglo XVI",
      "en": "First third of the 16th century"
    },
    "episode": {
      "es": "Expediciones de Juan Ponce de León a Florida",
      "en": "Juan Ponce de León's expeditions to Florida"
    },
    "referenceDate": {
      "es": "1513 y 1521",
      "en": "1513 and 1521"
    },
    "history": "Juan Ponce de León llegó a Florida en la expedición de 1513, después de su etapa en Puerto Rico. Volvió en 1521 con intención de establecerse. La resistencia de los habitantes de la región frustró el intento. Ponce de León fue herido y murió tras ser trasladado a Cuba.",
    "notesHeading": "Hechos y matices",
    "notes": "Las expediciones están documentadas por los registros de la Corona. La fuente de la eterna juventud forma parte de la leyenda asociada al viaje. El episodio cobra otra dimensión cuando se considera a las comunidades costeras como protagonistas de la defensa de su territorio.",
    "sources": [
      {
        "label": "PARES, Juan Ponce de León",
        "url": "https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/221127"
      }
    ]
  },
  {
    "track": 9,
    "slug": "tierra-de-esteban-gomez",
    "title": "Tierra de Esteban Gómez",
    "period": {
      "es": "Cartografía atlántica del siglo XVI",
      "en": "16th-century Atlantic cartography"
    },
    "episode": {
      "es": "Exploración de la costa atlántica de Norteamérica",
      "en": "Exploration of North America's Atlantic coast"
    },
    "referenceDate": {
      "es": "1524–1525",
      "en": "1524–1525"
    },
    "history": "Esteban Gómez, navegante portugués al servicio de la Corona, recorrió parte de la costa oriental norteamericana buscando un paso al otro océano. Volvió sin encontrarlo. El reconocimiento de la costa sí dejó huella y pasó a los mapas de la época bajo el nombre de «Tierra de Esteban Gómez».",
    "notesHeading": "Hechos y matices",
    "notes": "La cartografía permite seguir el resultado del viaje sin atribuir al piloto cada bahía ni cada topónimo moderno. Su aportación está en el trazado de un litoral que aún se conocía de manera fragmentaria en Europa.",
    "sources": [
      {
        "label": "Cartoteca de Andalucía, cartografía de la costa oriental de América",
        "url": "https://ws205.juntadeandalucia.es/institutodeestadisticaycartografia/cartoteca/mapa/ieca1988158094"
      },
      {
        "label": "Revista General de Marina, la exploración de Esteban Gómez",
        "url": "https://armada.defensa.gob.es/archivo/rgm/2016/06/cap05.pdf"
      }
    ]
  },
  {
    "track": 10,
    "slug": "los-cuatro-que-volvieron",
    "title": "Los Cuatro que Volvieron",
    "period": {
      "es": "Primera mitad del siglo XVI",
      "en": "First half of the 16th century"
    },
    "episode": {
      "es": "Supervivientes de la expedición de Pánfilo de Narváez",
      "en": "Survivors of the Pánfilo de Narváez expedition"
    },
    "referenceDate": {
      "es": "1528–1536",
      "en": "1528–1536"
    },
    "history": "La expedición de Narváez a Florida se deshizo entre pérdidas, intentos de navegación improvisados y años de marcha. Cuatro supervivientes llegaron a territorio bajo control español en 1536: Álvar Núñez Cabeza de Vaca, Andrés Dorantes, Alonso del Castillo Maldonado y Estebanico, un hombre norteafricano esclavizado. El viaje se sostuvo mediante la ayuda, el intercambio y el aprendizaje entre comunidades indígenas muy diversas.",
    "notesHeading": "Hechos y matices",
    "notes": "Cabeza de Vaca contó su experiencia en *Naufragios*. Es la voz de un superviviente y su lectura exige distinguir su itinerario general de las localizaciones modernas discutidas. Estebanico fue uno de los cuatro protagonistas de la travesía.",
    "sources": [
      {
        "label": "Álvar Núñez Cabeza de Vaca, Naufragios",
        "url": "https://www.cervantesvirtual.com/obra-visor/naufragios--0/html/feddcf8e-82b1-11df-acc7-002185ce6064_4.html"
      }
    ]
  },
  {
    "track": 11,
    "slug": "el-gran-rio",
    "title": "El Gran Río",
    "period": {
      "es": "Exploraciones del interior norteamericano",
      "en": "Explorations of the North American interior"
    },
    "episode": {
      "es": "Expedición de Hernando de Soto y el Misisipi",
      "en": "Hernando de Soto's expedition and the Mississippi"
    },
    "referenceDate": {
      "es": "1539–1543",
      "en": "1539–1543"
    },
    "history": "La expedición de Hernando de Soto desembarcó en Florida en 1539 y avanzó por el sureste de Norteamérica. Atravesó el Misisipi en 1541. Tras la muerte de Soto en 1542, Luis de Moscoso se hizo cargo de los supervivientes y acabó buscando una salida por el río hacia el golfo de México.",
    "notesHeading": "Hechos y matices",
    "notes": "El Misisipi era una vía de vida y comunicación para los pueblos que habitaban sus márgenes. El cruce figura en la historia de la exploración europea y la campaña incluyó episodios de violencia y resistencia indígena. Sus tramos se reconstruyen a partir de crónicas, con incertidumbre en parte del itinerario.",
    "sources": [
      {
        "label": "PARES, Hernando de Soto",
        "url": "https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/205211"
      },
      {
        "label": "Revista General de Marina, navegación de Luis de Moscoso",
        "url": "https://armada.defensa.gob.es/archivo/rgm/2008/200803.pdf"
      }
    ]
  },
  {
    "track": 12,
    "slug": "mas-alla-de-cibola",
    "title": "Más Allá de Cíbola",
    "period": {
      "es": "Expansión hacia el norte de Nueva España",
      "en": "Expansion north of New Spain"
    },
    "episode": {
      "es": "Expedición de Francisco Vázquez de Coronado",
      "en": "Francisco Vázquez de Coronado's expedition"
    },
    "referenceDate": {
      "es": "1540–1542",
      "en": "1540–1542"
    },
    "history": "Las noticias sobre Cíbola impulsaron la expedición que salió de Nueva España en 1540. Coronado encontró poblaciones sedentarias y fortificadas, pero las riquezas que esperaba no aparecieron. La búsqueda continuó hacia Quivira, en las grandes llanuras, mientras la expedición afrontaba conflictos con las comunidades de la región.",
    "notesHeading": "Hechos y matices",
    "notes": "Cíbola y Quivira eran lugares vinculados a sociedades reales. La promesa de ciudades fabulosamente ricas pertenece a las expectativas que movieron la expedición. En esa distancia entre la promesa y lo encontrado está el núcleo del episodio.",
    "sources": [
      {
        "label": "Archivo General de Indias, relaciones y noticias de Quivira y Cíbola",
        "url": "https://pares.cultura.gob.es/ParesBusquedas20/catalogo/description/121681"
      },
      {
        "label": "Real Academia de la Historia, Francisco Vázquez de Coronado",
        "url": "https://historia-hispanica.rah.es/biografias/45222-francisco-vazquez-de-coronado"
      }
    ]
  },
  {
    "track": 13,
    "slug": "la-costa-del-poniente",
    "title": "La Costa del Poniente",
    "period": {
      "es": "Navegaciones del Pacífico norteamericano",
      "en": "Voyages along the North American Pacific"
    },
    "episode": {
      "es": "Expedición de Juan Rodríguez Cabrillo y Bartolomé Ferrelo",
      "en": "Expedition of Juan Rodríguez Cabrillo and Bartolomé Ferrelo"
    },
    "referenceDate": {
      "es": "1542–1543",
      "en": "1542–1543"
    },
    "history": "Juan Rodríguez Cabrillo salió de Nueva España en 1542 y reconoció la costa del Pacífico. En septiembre entró en la bahía que llamó San Miguel, en el actual San Diego. Murió durante la expedición y el piloto Bartolomé Ferrelo asumió el mando y prolongó el reconocimiento antes de regresar.",
    "notesHeading": "Hechos y matices",
    "notes": "La entrada en San Miguel es un hito de la navegación europea por California, una costa ya habitada. Las fuentes discrepan sobre la correspondencia exacta entre algunos topónimos modernos y los de los diarios. El alcance más septentrional conviene expresarlo como aproximado.",
    "sources": [
      {
        "label": "Real Academia de la Historia, Juan Rodríguez Cabrillo",
        "url": "https://historia-hispanica.rah.es/biografias/39661-juan-rodriguez-cabrillo"
      },
      {
        "label": "Revista General de Marina, la continuación del viaje de Ferrelo",
        "url": "https://armada.defensa.gob.es/archivo/rgm/2012/11/201211.pdf"
      }
    ]
  },
  {
    "track": 14,
    "slug": "no-son-hombres",
    "title": "¿No Son Hombres?",
    "period": {
      "es": "Primeras décadas del dominio castellano en La Española",
      "en": "First decades of Castilian rule in Hispaniola"
    },
    "episode": {
      "es": "Sermón de fray Antonio de Montesinos en Santo Domingo",
      "en": "Friar Antonio de Montesinos's sermon in Santo Domingo"
    },
    "referenceDate": {
      "es": "Adviento de 1511",
      "en": "Advent 1511"
    },
    "history": "Montesinos subió al púlpito y, en nombre de su comunidad dominica, denunció el trato que recibían los indígenas. Puso a sus oyentes ante una pregunta sobre la que descansaba todo el sermón: qué derecho tenían a someter a otros hombres y a causarles aquel sufrimiento.",
    "notesHeading": "Hechos y matices",
    "notes": "Bartolomé de las Casas transmitió el sermón en su *Historia de las Indias*. La voz que se oye en la canción pertenece a ese episodio de 1511, anterior a la controversia de Valladolid. La escena del púlpito concentra la dimensión moral del disco.",
    "sources": [
      {
        "label": "Bartolomé de las Casas, Historia de las Indias, libro III",
        "url": "https://www.cervantesvirtual.com/obra-visor/historia-de-las-indias--0/html/d31cc52d-acd9-4776-a069-ee37b963f399_14.html"
      }
    ]
  },
  {
    "track": 15,
    "slug": "el-peso-del-mundo",
    "title": "El Peso del Mundo",
    "period": {
      "es": "Final del reinado de Carlos I",
      "en": "End of the reign of Charles I"
    },
    "episode": {
      "es": "Abdicaciones y retiro en Yuste",
      "en": "Abdications and retirement at Yuste"
    },
    "referenceDate": {
      "es": "1555–1558",
      "en": "1555–1558"
    },
    "history": "Carlos I de España y V del Sacro Imperio fue dejando el gobierno de sus dominios entre 1555 y 1556. En Yuste dispuso de aposentos junto al monasterio de los jerónimos y vivió allí sus últimos años. Murió en 1558. El álbum acaba en ese retiro, donde la escala de los territorios gobernados deja paso al espacio reducido de un cuarto.",
    "notesHeading": "Hechos y licencia poética",
    "notes": "La residencia y las abdicaciones están documentadas. El balance íntimo del emperador pertenece a la perspectiva del cierre. Su corona sirve para reunir las distintas consecuencias de las empresas que el disco ha recorrido.",
    "sources": [
      {
        "label": "Patrimonio Nacional, exposición Carlos I",
        "url": "https://www.patrimonionacional.es/microsites/tordesillas/acerca_exposicion.htm"
      },
      {
        "label": "Patrimonio Nacional, monasterio de San Jerónimo de Yuste",
        "url": "https://www.patrimonionacional.es/visita/monasterio-de-san-jeronimo-de-yuste"
      }
    ]
  }
];

/** Fuente de la copla que abre el disco III. */
export const europaEpigraphSource: HierroSource = {
  "label": "Copla anónima de la soldadesca española, recogida en la Revista Ejército",
  "url": "https://ejercito.defensa.gob.es/gl/Galerias/multimedia/revista-ejercito/2013/R_Ejercito_869.pdf"
};

export const europaSongs: HierroSong[] = [
  {
    "track": 1,
    "slug": "cerinola-las-luminarias-de-la-victoria",
    "title": "Ceriñola — Las luminarias de la victoria",
    "period": {
      "es": "Guerras de Italia",
      "en": "Italian Wars"
    },
    "episode": {
      "es": "Gonzalo Fernández de Córdoba frente al duque de Nemours",
      "en": "Gonzalo Fernández de Córdoba against the Duke of Nemours"
    },
    "referenceDate": {
      "es": "28 de abril de 1503",
      "en": "28 April 1503"
    },
    "history": "El Gran Capitán situó su infantería tras defensas de campaña en Ceriñola. Cuando los franceses atacaron, el terreno y el fuego de los arcabuceros dificultaron el avance. La victoria reforzó la posición de las tropas de los Reyes Católicos en la lucha por el reino de Nápoles.",
    "notesHeading": "Hechos y tradición",
    "notes": "El Museo del Ejército recoge el relato de una explosión accidental de pólvora en el campo español. La tradición atribuye al Gran Capitán la expresión «las luminarias de la victoria», con la que habría levantado el ánimo de sus tropas. La imagen da título al tema y convierte un revés en el momento decisivo de su relato.",
    "sources": [
      {
        "label": "Museo del Ejército, batalla de Ceriñola",
        "url": "https://ejercito.defensa.gob.es/museo/HECHOS_HISTORICOS/HECHOS_HISTORICOS/04.28_abril._BATALLA_DE_CERINOLA.html"
      },
      {
        "label": "Revista Ejército, monográfico El Gran Capitán",
        "url": "https://ejercito.defensa.gob.es/fr/Galerias/multimedia/revista-ejercito/2015/Revista_Ejercito_noviembre_896.pdf"
      }
    ]
  },
  {
    "track": 2,
    "slug": "pavia-el-rey-cautivo",
    "title": "Pavía — El Rey Cautivo",
    "period": {
      "es": "Guerras de Italia",
      "en": "Italian Wars"
    },
    "episode": {
      "es": "Derrota y captura de Francisco I de Francia",
      "en": "Defeat and capture of Francis I of France"
    },
    "referenceDate": {
      "es": "24 de febrero de 1525",
      "en": "24 February 1525"
    },
    "history": "Francisco I sitiaba Pavía cuando el ejército imperial entró en combate en el parque de Mirabello. La acción combinó infantería, caballería y fuego de arcabuz. El ejército francés fue derrotado y el rey cayó prisionero. El tema encuentra en esa captura la imagen de una jornada que cambió el curso de la guerra en Italia.",
    "notesHeading": "Hechos y matices",
    "notes": "El ejército de Carlos V reunía contingentes de distinta procedencia. Varios combatientes quedaron asociados a la captura del monarca, entre ellos Juan de Urbieta y Alonso Pita da Veiga. El rey cautivo del título sintetiza el resultado colectivo de la batalla.",
    "sources": [
      {
        "label": "Instituto de Historia y Cultura Militar, exposición Tercios españoles",
        "url": "https://ejercito.defensa.gob.es/ca/Galerias/Imagenes/unidades/Madrid/ihycm/Noticias/2025/20250624-tercios-espanoles-ceuta/1.pdf"
      },
      {
        "label": "Memorial de Caballería, Alonso Pita da Veiga",
        "url": "https://ejercito.defensa.gob.es/Galerias/Descarga_pdf/Unidades/Valladolid/acab/memorial_de_caballeria/memorial_95/95-15-personaje-ilustre-pita-da-veiga.pdf"
      }
    ]
  },
  {
    "track": 3,
    "slug": "san-quintin-el-dia-de-san-lorenzo",
    "title": "San Quintín — El Día de San Lorenzo",
    "period": {
      "es": "Guerra entre Felipe II y Enrique II de Francia",
      "en": "War between Philip II and Henry II of France"
    },
    "episode": {
      "es": "Derrota del ejército francés de socorro",
      "en": "Defeat of the French relief army"
    },
    "referenceDate": {
      "es": "10 de agosto de 1557",
      "en": "10 August 1557"
    },
    "history": "Las fuerzas de Felipe II, mandadas por Manuel Filiberto de Saboya, sitiaban San Quintín. El ejército del condestable de Montmorency intentó socorrer la plaza y fue derrotado. La fecha del combate, festividad de san Lorenzo, explica el título de la canción.",
    "notesHeading": "Hechos y memoria",
    "notes": "La batalla campal y la rendición posterior de la ciudad corresponden a momentos distintos de la campaña. La victoria quedó vinculada a la memoria de San Lorenzo de El Escorial, que Felipe II mandó construir años después.",
    "sources": [
      {
        "label": "Museo del Ejército, batalla de San Quintín",
        "url": "https://ejercito.defensa.gob.es/museo/HECHOS_HISTORICOS/HECHOS_HISTORICOS/08.10_agosto_BATALLA_DE_SAN_QUINTIN.html"
      }
    ]
  },
  {
    "track": 4,
    "slug": "san-telmo-el-precio-del-tiempo",
    "title": "San Telmo — El Precio del Tiempo",
    "period": {
      "es": "Rivalidad en el Mediterráneo del siglo XVI",
      "en": "16th-century Mediterranean rivalry"
    },
    "episode": {
      "es": "Defensa del fuerte de San Telmo en el Gran Sitio de Malta",
      "en": "Defence of Fort St Elmo in the Great Siege of Malta"
    },
    "referenceDate": {
      "es": "Mayo–junio de 1565",
      "en": "May–June 1565"
    },
    "history": "El fuerte de San Telmo guardaba un punto clave a la entrada de los puertos malteses. Las fuerzas otomanas concentraron allí el ataque y lo tomaron el 23 de junio. Su guarnición resistió durante semanas, mientras los defensores de las demás plazas se preparaban y el socorro se organizaba desde Sicilia. El tiempo ganado explica el título.",
    "notesHeading": "Hechos y matices",
    "notes": "San Telmo cayó durante un asedio que siguió hasta septiembre. La Orden de San Juan, combatientes de distintas procedencias y el socorro naval de García de Toledo forman parte de la defensa de la isla.",
    "sources": [
      {
        "label": "Ejército de Tierra, La defensa de San Telmo",
        "url": "https://publicaciones.defensa.gob.es/media/downloadable/files/links/t/i/tierra-digital-112.pdf"
      },
      {
        "label": "Revista de Historia Naval, García de Toledo y el sitio de Malta",
        "url": "https://armada.defensa.gob.es/archivo/mardigitalrevistas/rhn/2023/160/RHN160entera.pdf"
      }
    ]
  },
  {
    "track": 5,
    "slug": "el-camino-espanol-picas-sobre-los-alpes",
    "title": "El Camino Español — Picas sobre los Alpes",
    "period": {
      "es": "Segunda mitad del siglo XVI y primeras décadas del XVII",
      "en": "Second half of the 16th century and early decades of the 17th"
    },
    "episode": {
      "es": "Corredores militares desde Italia a los Países Bajos",
      "en": "Military corridors from Italy to the Low Countries"
    },
    "referenceDate": {
      "es": "1567 como fecha de referencia",
      "en": "1567 as the reference date"
    },
    "history": "En 1567, el duque de Alba condujo tropas desde el norte de Italia hacia los Países Bajos. Atravesar los Alpes era parte de una empresa que exigía acordar derechos de paso, organizar etapas y reunir víveres. Las picas del título convierten esa logística en una imagen: una columna que sigue avanzando mucho antes de llegar a la batalla.",
    "notesHeading": "Hechos y matices",
    "notes": "El Camino Español fue una red de corredores que cambió según la diplomacia y las fronteras. El itinerario de 1567 sirve como punto de partida para entender cómo se mantenían ejércitos a gran distancia de sus lugares de reclutamiento.",
    "sources": [
      {
        "label": "Ejército de Tierra, itinerario del Camino Español",
        "url": "https://ejercito.defensa.gob.es/Galerias/Descarga_pdf/EjercitoTierra/Noticias/2014/05/Triptico_El_Camino_Espannol.pdf"
      },
      {
        "label": "Revista Ejército, estudio del Camino Español",
        "url": "https://ejercito.defensa.gob.es/gl/Galerias/multimedia/revista-ejercito/2013/R_Ejercito_869.pdf"
      }
    ]
  },
  {
    "track": 6,
    "slug": "lepanto-la-mas-alta-ocasion",
    "title": "Lepanto — La más alta ocasión",
    "period": {
      "es": "Rivalidad mediterránea entre la Santa Liga y el Imperio otomano",
      "en": "Mediterranean rivalry between the Holy League and the Ottoman Empire"
    },
    "episode": {
      "es": "Batalla naval de Lepanto",
      "en": "Naval battle of Lepanto"
    },
    "referenceDate": {
      "es": "7 de octubre de 1571",
      "en": "7 October 1571"
    },
    "history": "La flota de la Santa Liga, mandada por don Juan de Austria, combatió contra la armada otomana en aguas próximas a la entrada del golfo de Patras. La coalición reunió a la Monarquía Hispánica, Venecia, el papado y otros aliados. Álvaro de Bazán mandó la reserva. Miguel de Cervantes combatió y fue herido a bordo de la galera *Marquesa*.",
    "notesHeading": "Hechos y testimonio",
    "notes": "El título procede del prólogo a la segunda parte del *Quijote*, donde Cervantes recordó Lepanto como «la más alta ocasión que vieron los siglos pasados, los presentes, ni esperan ver los venideros». Es el recuerdo de un combatiente escrito más de cuarenta años después de la batalla.",
    "sources": [
      {
        "label": "Museo Naval, la Santa Liga en Lepanto",
        "url": "https://armada.defensa.gob.es/archivo/museonaval/02museo/08museodigital/Itinerarios/Lepanto/Santaliga.pdf"
      },
      {
        "label": "Revista General de Marina, 450 aniversario de Lepanto",
        "url": "https://armada.defensa.gob.es/archivo/rgm/2021/08/rgmago2021.pdf"
      },
      {
        "label": "Biblioteca Virtual Miguel de Cervantes, prólogo de la segunda parte del Quijote",
        "url": "https://www.cervantesvirtual.com/obra-visor-din/segunda-parte-del-ingenioso-caballero-don-quijote-de-la-mancha--0/html/ff311ff4-82b1-11df-acc7-002185ce6064_98.html"
      }
    ]
  },
  {
    "track": 7,
    "slug": "goes-por-el-escalda",
    "title": "Goes — Por el Escalda",
    "period": {
      "es": "Guerra de los Ochenta Años",
      "en": "Eighty Years' War"
    },
    "episode": {
      "es": "Socorro de Goes por Cristóbal de Mondragón",
      "en": "Relief of Goes by Cristóbal de Mondragón"
    },
    "referenceDate": {
      "es": "Noche del 20 al 21 de octubre de 1572",
      "en": "Night of 20–21 October 1572"
    },
    "history": "Goes, en Zelanda, estaba sitiada. Cristóbal de Mondragón condujo hombres de distintos contingentes a través del Escalda Oriental. Con guías locales y aprovechando la marea, vadearon una extensión de bajos y brazos de agua y alcanzaron la zona desde la que pudieron socorrer la plaza.",
    "notesHeading": "Hechos y matices",
    "notes": "El estudio de la *Revista Ejército* sitúa el inicio de la marcha al anochecer del día 20. El conocimiento local y la coordinación fueron decisivos. El Escalda funciona en este tema como el obstáculo que la columna tiene que salvar. En «Amberes» reaparece como una vía de suministros que el ejército intenta cerrar.",
    "sources": [
      {
        "label": "Revista Ejército, estudio del socorro de Goes",
        "url": "https://ejercito.defensa.gob.es/Galerias/multimedia/revista-ejercito/2016/903/accesible/revista_ejercito_junio_903.pdf"
      }
    ]
  },
  {
    "track": 8,
    "slug": "gembloux-que-tiemble-el-camino",
    "title": "Gembloux — Que tiemble el camino",
    "period": {
      "es": "Guerra de los Ochenta Años",
      "en": "Eighty Years' War"
    },
    "episode": {
      "es": "Derrota del ejército de los Estados Generales",
      "en": "Defeat of the army of the States General"
    },
    "referenceDate": {
      "es": "31 de enero de 1578",
      "en": "31 January 1578"
    },
    "history": "Cerca de Gembloux, las fuerzas de don Juan de Austria alcanzaron a un ejército de los Estados Generales que marchaba en retirada. Alejandro Farnesio dirigió la acción de caballería que golpeó su retaguardia. El desorden se propagó por la columna y convirtió el choque en una victoria de las fuerzas reales.",
    "notesHeading": "Hechos y matices",
    "notes": "La posición de ambos ejércitos en movimiento explica la rapidez del desenlace. El camino del título es parte del episodio: allí una retirada todavía organizada se convirtió en desbandada.",
    "sources": [
      {
        "label": "Ejército de Tierra, Los tercios españoles y Alejandro Farnesio",
        "url": "https://ejercito.defensa.gob.es/Galerias/Descarga_pdf/EjercitoTierra/tropa_menuda/Los_Tercios_Espanoles_y_Alejandro_Farnesio.pdf"
      },
      {
        "label": "Tierra, la batalla de Gembloux",
        "url": "https://ejercito.defensa.gob.es/Galerias/multimedia/boletines/2025/114/accesible/tierra-digital-114.pdf"
      }
    ]
  },
  {
    "track": 9,
    "slug": "las-terceras-aun-flota-el-san-mateo",
    "title": "Las Terceras — Aún flota el San Mateo",
    "period": {
      "es": "Crisis sucesoria portuguesa",
      "en": "Portuguese succession crisis"
    },
    "episode": {
      "es": "Batalla naval de las Azores y resistencia del galeón *San Mateo*",
      "en": "Naval battle of the Azores and the stand of the galleon *San Mateo*"
    },
    "referenceDate": {
      "es": "26 de julio de 1582",
      "en": "26 July 1582"
    },
    "history": "Álvaro de Bazán derrotó a la escuadra de Felipe Strozzi, que apoyaba al prior de Crato en su disputa por el trono portugués. En la batalla destacó el *San Mateo*, en el que iba embarcado Lope de Figueroa. El disco reduce el horizonte de la batalla a la cubierta de ese galeón y a su resistencia en medio del combate.",
    "notesHeading": "Hechos y matices",
    "notes": "La batalla se conoce como de las Terceras o de la isla Terceira. La *Revista de Historia Naval* sitúa el combate del *San Mateo* en aguas de San Miguel. El episodio corresponde a la victoria naval de 1582. La ocupación de Terceira fue una operación posterior, en 1583.",
    "sources": [
      {
        "label": "PARES, batalla de la isla Terceira",
        "url": "https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/147840"
      },
      {
        "label": "Revista de Historia Naval, historial del galeón San Mateo",
        "url": "https://armada.defensa.gob.es/archivo/mardigitalrevistas/rhn/2012/201216.pdf"
      }
    ]
  },
  {
    "track": 10,
    "slug": "amberes-el-puente-sobre-el-escalda",
    "title": "Amberes — El puente sobre el Escalda",
    "period": {
      "es": "Guerra de los Ochenta Años",
      "en": "Eighty Years' War"
    },
    "episode": {
      "es": "Asedio de Amberes por Alejandro Farnesio",
      "en": "Siege of Antwerp by Alexander Farnese"
    },
    "referenceDate": {
      "es": "1584–1585, con rendición el 17 de agosto de 1585",
      "en": "1584–1585, with surrender on 17 August 1585"
    },
    "history": "Para aislar Amberes, Alejandro Farnesio levantó una barrera fortificada sobre el Escalda. El puente bloqueaba el paso de embarcaciones que podían abastecer la ciudad. Los defensores trataron de abrir el río con buques explosivos. Mantener el bloqueo exigió reparar daños y defender la obra hasta que la plaza capituló.",
    "notesHeading": "Hechos y vestigios",
    "notes": "El Museo del Ejército conserva un pilote del puente. La pieza da una dimensión material al episodio y permite explicar por qué en el título pesa tanto una obra de ingeniería como el nombre de la ciudad.",
    "sources": [
      {
        "label": "Museo del Ejército, rendición de Amberes y pilote del puente",
        "url": "https://ejercito.defensa.gob.es/museo/HECHOS_HISTORICOS/HECHOS_HISTORICOS/08.16_RENDICION_DE_LA_CIUDAD_DE_AMBERES_-1585-.html"
      },
      {
        "label": "Ejército de Tierra, estudio sobre Alejandro Farnesio",
        "url": "https://ejercito.defensa.gob.es/Galerias/Descarga_pdf/EjercitoTierra/tropa_menuda/Los_Tercios_Espanoles_y_Alejandro_Farnesio.pdf"
      }
    ]
  },
  {
    "track": 11,
    "slug": "empel-bajo-el-hielo",
    "title": "Empel — Bajo el hielo",
    "period": {
      "es": "Guerra de los Ochenta Años",
      "en": "Eighty Years' War"
    },
    "episode": {
      "es": "El tercio de Francisco Arias de Bobadilla y la tradición de Empel",
      "en": "Francisco Arias de Bobadilla's tercio and the Empel tradition"
    },
    "referenceDate": {
      "es": "7–8 de diciembre de 1585",
      "en": "7–8 December 1585"
    },
    "history": "Los hombres de Bobadilla quedaron cercados en la zona de Bommel, con terrenos inundados a su alrededor. El relato tradicional cuenta que un soldado halló una imagen de la Inmaculada Concepción mientras cavaba. Las aguas se helaron y el cambio de condiciones favoreció la salida de los sitiados. La letra canta el episodio desde la memoria de quienes vieron aquel vuelco como un milagro.",
    "notesHeading": "Hechos y tradición",
    "notes": "El Ejército vincula la devoción de la Infantería a ese relato. El hallazgo y su significado providencial se transmiten como parte de la tradición de Empel. El patronazgo oficial de la Inmaculada en el Arma de Infantería data de 1892, tres siglos después del episodio.",
    "sources": [
      {
        "label": "Museo del Ejército, Empel y el patronazgo de la Inmaculada",
        "url": "https://ejercito.defensa.gob.es/museo/HECHOS_HISTORICOS/HECHOS_HISTORICOS/12.08_diciembre_FESTIVIDAD_INMACULADA_CONCEPCION.html"
      },
      {
        "label": "Academia de Infantería, revista memorial n.º 81, Tercio de Zamoranos o de Bobadilla",
        "url": "https://ejercito.defensa.gob.es/en/unidades/Toledo/acinf/Publicaciones/81/carta_presentacion_asoc.pdf"
      }
    ]
  },
  {
    "track": 12,
    "slug": "la-empresa-de-inglaterra-el-mar-de-la-vuelta",
    "title": "La Empresa de Inglaterra — El mar de la vuelta",
    "period": {
      "es": "Guerra anglo-española",
      "en": "Anglo-Spanish War"
    },
    "episode": {
      "es": "Campaña de la Gran Armada y regreso por el Atlántico norte",
      "en": "The Great Armada campaign and the return through the North Atlantic"
    },
    "referenceDate": {
      "es": "1588",
      "en": "1588"
    },
    "history": "Felipe II envió una armada mandada por el duque de Medina Sidonia con la misión de enlazar con el ejército de Alejandro Farnesio en Flandes. Tras los combates del canal y Gravelinas, el enlace quedó frustrado. La flota regresó rodeando Escocia e Irlanda. Los temporales, los daños acumulados y la falta de provisiones convirtieron la vuelta en otra prueba para las tripulaciones.",
    "notesHeading": "Hechos y matices",
    "notes": "La campaña tuvo un objetivo militar concreto que quedó incumplido. El título desplaza el foco a quienes tuvieron que gobernar los barcos dañados y regresar. El combate y los naufragios de la vuelta fueron fases distintas de la misma empresa.",
    "sources": [
      {
        "label": "Revista de Historia Naval, el plan de la Empresa de Inglaterra",
        "url": "https://armada.defensa.gob.es/archivo/mardigitalrevistas/rhn/1988/1988n21.pdf"
      },
      {
        "label": "Biblioteca Virtual de Defensa, Una crónica de la retaguardia de la Gran Armada",
        "url": "https://bibliotecavirtual.defensa.gob.es/BVMDefensa/es/catalogo_imagenes/grupo.do?path=329310"
      }
    ]
  },
  {
    "track": 13,
    "slug": "breda-que-salgan-con-sus-banderas",
    "title": "Breda — Que salgan con sus banderas",
    "period": {
      "es": "Guerra de los Ochenta Años",
      "en": "Eighty Years' War"
    },
    "episode": {
      "es": "Asedio y capitulación de Breda ante Ambrosio de Spínola",
      "en": "Siege and capitulation of Breda to Ambrogio Spinola"
    },
    "referenceDate": {
      "es": "1624–1625, con capitulación el 2 de junio y entrega el 5 de junio de 1625",
      "en": "1624–1625, with capitulation on 2 June and handover on 5 June 1625"
    },
    "history": "Spínola sometió Breda a un cerco prolongado. Tras la capitulación, la guarnición de Justino de Nassau salió con sus armas y banderas, según las condiciones concedidas. La canción hace de ese momento su centro: el honor concedido a quienes defendieron la plaza forma parte de la victoria.",
    "notesHeading": "Hechos y memoria",
    "notes": "La salida con banderas se recoge en la historia del episodio. Velázquez recreó años después la entrega de las llaves en *Las lanzas*. Su cuadro es una interpretación del encuentro y de su significado para la corte de Felipe IV.",
    "sources": [
      {
        "label": "Regimiento de Infantería Inmemorial del Rey n.º 1, estudio de la capitulación de Breda",
        "url": "https://ejercito.defensa.gob.es/Galerias/Descarga_pdf/Unidades/Madrid/rinf1/REVISTA_numero_25.pdf"
      },
      {
        "label": "Junta de Castilla-La Mancha, ficha de La rendición de Breda",
        "url": "https://cultura.castillalamancha.es/sites/default/files/2020-10/Cartelas%20y%20Paneles_tome.pdf"
      }
    ]
  },
  {
    "track": 14,
    "slug": "nordlingen-todo-el-camino-cabe-en-esta-cuesta",
    "title": "Nördlingen — Todo el camino cabe en esta cuesta",
    "period": {
      "es": "Guerra de los Treinta Años",
      "en": "Thirty Years' War"
    },
    "episode": {
      "es": "Batalla de Nördlingen y defensa de la colina de Albuch",
      "en": "Battle of Nördlingen and the defence of the Albuch hill"
    },
    "referenceDate": {
      "es": "6 de septiembre de 1634",
      "en": "6 September 1634"
    },
    "history": "El ejército del cardenal-infante Fernando de Austria se unió al de los Habsburgo imperiales cerca de Nördlingen. La colina de Albuch fue uno de los puntos decisivos. Allí se sostuvieron posiciones que las fuerzas suecas y sus aliados intentaron quebrar en repetidos ataques. La victoria permitió al cardenal-infante continuar su marcha hacia los Países Bajos.",
    "notesHeading": "Hechos y licencia poética",
    "notes": "La cuesta del título sitúa al oyente en el terreno y condensa en una posición el esfuerzo de una campaña. La victoria correspondió a un ejército aliado que reunió fuerzas de la Monarquía Hispánica e imperiales.",
    "sources": [
      {
        "label": "Instituto de Historia y Cultura Militar, Nördlingen y la colina de Albuch",
        "url": "https://ejercito.defensa.gob.es/va/Galerias/Descarga_pdf/Unidades/Madrid/Ihcm/2023/20230612-expo-soldados-sevilla-catalogo.pdf"
      },
      {
        "label": "Ejército de Tierra, exposición sobre el Camino Español",
        "url": "https://ejercito.defensa.gob.es/noticias/2014/09/3574_exposicion_camino_espanol_en_bruselas.html?__locale=es"
      }
    ]
  },
  {
    "track": 15,
    "slug": "rocroi-el-peso-de-las-picas",
    "title": "Rocroi — El peso de las picas",
    "period": {
      "es": "Guerra franco-española en el marco de la Guerra de los Treinta Años",
      "en": "Franco-Spanish War within the Thirty Years' War"
    },
    "episode": {
      "es": "Derrota del ejército de Francisco de Melo",
      "en": "Defeat of Francisco de Melo's army"
    },
    "referenceDate": {
      "es": "19 de mayo de 1643",
      "en": "19 May 1643"
    },
    "history": "El ejército de Francisco de Melo se enfrentó al del duque de Enghien cerca de Rocroi. La derrota de los flancos dejó a parte de la infantería en una situación crítica. Hubo unidades que resistieron, hombres que cayeron prisioneros y otros que pudieron retirarse tras la capitulación. La canción sigue a quienes permanecieron juntos al final del combate.",
    "notesHeading": "Hechos y tradición",
    "notes": "«Contad los muertos», la frase que la canción pone en boca de un oficial, pertenece a la leyenda de Rocroi. La batalla fue una derrota de peso. Los tercios siguieron combatiendo después, como muestra la victoria de Valenciennes en 1656, evocada en la letra.",
    "sources": [
      {
        "label": "Revista Ejército, batalla de Rocroi y revisión de sus mitos",
        "url": "https://ejercito.defensa.gob.es/Galerias/multimedia/revista-ejercito/2016/908/accesible/Revista_Ejercito_Accesible.pdf"
      },
      {
        "label": "Ejército de Tierra, historial del Regimiento Tenerife y Rocroi",
        "url": "https://ejercito.defensa.gob.es/unidades/Santa_Cruz_De_Tenerife/ril49/Historial/Guion/Corbatas/corbata_02.html"
      }
    ]
  },
  {
    "track": 16,
    "slug": "espana-que-lo-cuente-europa",
    "title": "España — Que lo cuente Europa",
    "period": {
      "es": "Siglos XVI y XVII",
      "en": "16th and 17th centuries"
    },
    "episode": {
      "es": "Cierre del álbum y memoria militar de la Monarquía Hispánica",
      "en": "Album closer and the military memory of the Hispanic Monarchy"
    },
    "referenceDate": {
      "es": "Recorrido de conjunto",
      "en": "Overview of the whole album"
    },
    "history": "El cierre reúne las imágenes que han recorrido el disco: las campañas de Italia del Gran Capitán, el Mediterráneo de don Juan de Austria y Álvaro de Bazán, los caminos de los tercios y la memoria religiosa de Empel. Europa aparece como escenario de esa historia y como el lugar donde quedó su huella, desde los puertos mediterráneos hasta los Países Bajos.",
    "notesHeading": "Hechos y licencia poética",
    "notes": "La canción reúne episodios de generaciones distintas en un solo relato. La Monarquía Hispánica sostuvo sus campañas con alianzas, ejércitos de procedencias diversas y una red de rutas marítimas y terrestres. La voz del cierre celebra esa historia compartida desde la perspectiva del álbum.",
    "sources": [
      {
        "label": "Museo del Ejército, los tercios en la Europa moderna",
        "url": "https://ejercito.defensa.gob.es/museo/educacion/recursos_educativos/batalla_de_los_tercios/index.html"
      },
      {
        "label": "Armada, auge y declive del poder naval",
        "url": "https://armada.defensa.gob.es/ArmadaPortal/page/Portal/ArmadaEspannola/conocenosespeciales/prefLang-es/02dia-de-las-fuerzas-armadas--07dia-de-las-fuerzas-armadas-2012--01conoce-a-la-armada--00historiade-la-armada--02auge-y-declive-poder-naval-es"
      }
    ]
  }
];
