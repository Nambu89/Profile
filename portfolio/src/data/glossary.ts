// portfolio/src/data/glossary.ts
// Términos técnicos consolidados para /glosario-ia/ (Schema DefinedTermSet).
// Las URLs sameAs de Wikidata proceden exclusivamente de research/raw/entities-phase2.json.

export type GlossaryGroup =
  | 'Arquitectura y RAG'
  | 'Agentes y protocolos'
  | 'Cloud e IA privada'
  | 'Gobierno, seguridad y AI Act';

export interface GlossaryTerm {
  id: string;
  name: string;
  group: GlossaryGroup;
  shortDefinition: string;
  pymeTakeaway: string;
  relatedService: { href: string; label: string };
  relatedGuides: Array<{ href: string; label: string }>;
  wikidata?: string;
}

export const GLOSSARY_GROUPS: GlossaryGroup[] = [
  'Arquitectura y RAG',
  'Agentes y protocolos',
  'Cloud e IA privada',
  'Gobierno, seguridad y AI Act',
];

export const glossaryTerms: GlossaryTerm[] = [
  {
    id: 'rag',
    name: 'RAG (Generación aumentada por recuperación)',
    group: 'Arquitectura y RAG',
    wikidata: 'https://www.wikidata.org/wiki/Q121362277',
    shortDefinition:
      'Patrón de arquitectura que consulta documentación interna actualizada en el momento de la pregunta e inyecta solo los fragmentos pertinentes en el prompt del modelo lingüístico.',
    pymeTakeaway:
      'Evita entrenar modelos propios y permite responder sobre tarifas, contratos o manuales recientes con citas verificables al documento original.',
    relatedService: {
      href: '/servicios/arquitectura-sistemas-ia/',
      label: 'Arquitectura de sistemas de IA',
    },
    relatedGuides: [
      { href: '/guias/arquitectura-rag-empresas/', label: 'Arquitectura RAG en producción' },
      { href: '/guias/rag-on-premise/', label: 'RAG privado on-premise' },
    ],
  },
  {
    id: 'chunking',
    name: 'Chunking estructural',
    group: 'Arquitectura y RAG',
    shortDefinition:
      'División de documentos extensos en bloques coherentes respetando secciones, encabezados, tablas completas y metadatos de origen antes de indexarlos para búsqueda RAG.',
    pymeTakeaway:
      'Sustituir el corte ciego por tamaño fijo evita partir cláusulas legales o tablas financieras a la mitad y reduce alucinaciones en respuestas internas.',
    relatedService: {
      href: '/servicios/arquitectura-sistemas-ia/',
      label: 'Arquitectura de sistemas de IA',
    },
    relatedGuides: [
      { href: '/guias/arquitectura-rag-empresas/', label: 'Guía de diseño RAG' },
      { href: '/guias/vertex-ai-arquitectura/', label: 'Estructurar Vertex AI y RAG Engine' },
    ],
  },
  {
    id: 'busqueda-hibrida',
    name: 'Búsqueda híbrida (BM25 + vectorial)',
    group: 'Arquitectura y RAG',
    shortDefinition:
      'Combinación simultánea de recuperación léxica exacta por palabras clave (BM25) y similitud semántica mediante embeddings densos, unificada habitualmente con Reciprocal Rank Fusion.',
    pymeTakeaway:
      'Resulta indispensable en PYMEs porque los vectores por sí solos fallan al buscar referencias de pieza, CIF, códigos de contrato o siglas internas.',
    relatedService: {
      href: '/servicios/arquitectura-sistemas-ia/',
      label: 'Arquitectura de sistemas de IA',
    },
    relatedGuides: [
      { href: '/guias/arquitectura-rag-empresas/', label: 'Cómo combinar BM25 y vectores' },
      { href: '/guias/rag-on-premise/', label: 'Índices híbridos sin nube externa' },
    ],
  },
  {
    id: 'reranking',
    name: 'Reranking',
    group: 'Arquitectura y RAG',
    shortDefinition:
      'Segunda etapa de filtrado donde un modelo evaluador especializado reordena los primeros 20 o 30 candidatos recuperados para dejar únicamente los 5 o 8 fragmentos con mayor señal.',
    pymeTakeaway:
      'Recorta el consumo de tokens enviados al modelo generador y eleva la precisión sin cambiar el modelo de lenguaje principal.',
    relatedService: {
      href: '/servicios/arquitectura-sistemas-ia/',
      label: 'Arquitectura de sistemas de IA',
    },
    relatedGuides: [
      { href: '/guias/arquitectura-rag-empresas/', label: 'Reranking en pipelines RAG' },
    ],
  },
  {
    id: 'acl-rag',
    name: 'Prefiltrado ACL en RAG',
    group: 'Arquitectura y RAG',
    shortDefinition:
      'Aplicación de listas de control de acceso (Access Control Lists) del usuario directamente dentro de la consulta al índice documental antes de construir el contexto del modelo.',
    pymeTakeaway:
      'Impide que un empleado de soporte lea nóminas, márgenes o contratos confidenciales resumidos por el asistente corporativo.',
    relatedService: {
      href: '/servicios/seguridad-inteligencia-artificial/',
      label: 'Seguridad en inteligencia artificial',
    },
    relatedGuides: [
      { href: '/guias/rag-on-premise/', label: 'RBAC y permisos en RAG local' },
      { href: '/guias/owasp-llm-top-10-prompt-injection/', label: 'Defensas OWASP Top 10 LLM' },
    ],
  },
  {
    id: 'multiagente',
    name: 'Sistema multiagente',
    group: 'Agentes y protocolos',
    wikidata: 'https://www.wikidata.org/wiki/Q529909',
    shortDefinition:
      'Conjunto de agentes especializados que colaboran con herramientas, memoria acotada y reglas de transición explícitas para resolver procesos complejos divididos en subtareas verificables.',
    pymeTakeaway:
      'Solo merece la pena frente a un agente único cuando cambian permisos entre áreas, existen pasos paralelos o hace falta separar contextos incompatibles.',
    relatedService: {
      href: '/servicios/sistemas-multiagente/',
      label: 'Sistemas multiagente en producción',
    },
    relatedGuides: [
      { href: '/guias/un-agente-o-varios/', label: 'Cuándo usar un agente o varios' },
      { href: '/guias/agentes-ia-guia-empresarial/', label: 'Taxonomía de agentes para empresas' },
    ],
  },
  {
    id: 'orquestacion',
    name: 'Orquestación agéntica',
    group: 'Agentes y protocolos',
    shortDefinition:
      'Capa de control que decide el orden de ejecución, el paso de estado entre pasos, el manejo de errores, los límites de iteraciones y las pausas humanas en flujos con modelos.',
    pymeTakeaway:
      'Un workflow determinista bien diseñado suele ser más barato, predecible y fácil de depurar que dejar que un supervisor LLM improvise el enrutado.',
    relatedService: {
      href: '/servicios/implementacion-sistemas-multiagente/',
      label: 'Implementación de sistemas multiagente',
    },
    relatedGuides: [
      { href: '/guias/orquestador-agentes-ia/', label: 'Patrones de orquestador en IA' },
      { href: '/guias/langgraph-en-produccion/', label: 'Grafos con estado en LangGraph' },
    ],
  },
  {
    id: 'mcp',
    name: 'MCP (Model Context Protocol)',
    group: 'Agentes y protocolos',
    shortDefinition:
      'Estándar abierto que define contratos uniformes para exponer herramientas, fuentes de datos y prompts a modelos o agentes sin reescribir conectores para cada plataforma.',
    pymeTakeaway:
      'Reduce el bloqueo con un único proveedor cloud: los mismos conectores de ERP o CRM en MCP sirven en Microsoft Foundry, Vertex AI o código Python propio.',
    relatedService: {
      href: '/servicios/implementacion-sistemas-multiagente/',
      label: 'Implementación de sistemas multiagente',
    },
    relatedGuides: [
      { href: '/guias/arquitectura-agentes-ia/', label: 'Capas y contratos MCP' },
      { href: '/guias/agentes-ia-open-source/', label: 'Agentes con herramientas abiertas' },
    ],
  },
  {
    id: 'human-in-the-loop',
    name: 'Human-in-the-loop (HITL)',
    group: 'Agentes y protocolos',
    shortDefinition:
      'Diseño operativo donde el agente prepara propuestas o borradores estructurados y suspende el flujo hasta recibir confirmación explícita de una persona autorizada antes de ejecutar acciones irreversibles.',
    pymeTakeaway:
      'Permite aprovechar la velocidad de la IA en facturación, RRHH o envío a clientes cumpliendo además las exigencias de supervisión humana del AI Act.',
    relatedService: {
      href: '/servicios/gobierno-seguridad-ia/',
      label: 'Gobierno y seguridad de IA',
    },
    relatedGuides: [
      { href: '/guias/agentes-autonomos-ia-empresas/', label: 'Matriz de control humano' },
      { href: '/guias/gobierno-agentes-ia/', label: 'Gobierno y trazas de agentes' },
    ],
  },
  {
    id: 'hosted-agent',
    name: 'Hosted Agent (Microsoft Foundry)',
    group: 'Agentes y protocolos',
    shortDefinition:
      'Modalidad de Microsoft Foundry Agent Service que ejecuta el código propio del agente en contenedor gestionado con identidad Entra ID, trazas y despliegue reproducible con azd.',
    pymeTakeaway:
      'Aporta la flexibilidad completa de programar en Python con Microsoft Agent Framework o LangGraph sin administrar servidores Kubernetes desde cero.',
    relatedService: {
      href: '/servicios/microsoft-foundry/',
      label: 'Consultoría Microsoft Foundry',
    },
    relatedGuides: [
      { href: '/guias/microsoft-foundry-agent-service/', label: 'Agent Service frente a Hosted Agents' },
      { href: '/guias/microsoft-agent-framework/', label: 'Microsoft Agent Framework en Azure' },
    ],
  },
  {
    id: 'llm-open-source',
    name: 'LLM de código abierto y pesos abiertos',
    group: 'Cloud e IA privada',
    wikidata: 'https://www.wikidata.org/wiki/Q1130645',
    shortDefinition:
      'Modelos de lenguaje publicados con pesos descargables para ejecutarlos en servidor propio o nube dedicada, bajo licencias permisivas (Apache 2.0, MIT) o licencias de pesos abiertos con condiciones comerciales.',
    pymeTakeaway:
      'Revisar la licencia concreta antes de adoptar un modelo evita incumplimientos legales o sorpresas cuando crece el número de usuarios.',
    relatedService: {
      href: '/servicios/ia-open-source-privada/',
      label: 'IA privada con código abierto',
    },
    relatedGuides: [
      { href: '/guias/ia-open-source-empresas/', label: 'Licencias open source en empresa' },
      { href: '/guias/modelos-ia-open-source-empresas/', label: 'Cómo seleccionar modelos abiertos' },
    ],
  },
  {
    id: 'vllm',
    name: 'Motor de inferencia vLLM',
    group: 'Cloud e IA privada',
    shortDefinition:
      'Servidor de inferencia de alto rendimiento en GPU basado en gestión paginada de memoria KV-cache (PagedAttention) y batching continuo para atender peticiones concurrentes sobre modelos abiertos.',
    pymeTakeaway:
      'Marca el salto técnico entre pruebas locales en un equipo con Ollama y un servicio multiusuario estable en red corporativa.',
    relatedService: {
      href: '/servicios/ia-on-premise/',
      label: 'Despliegue de IA on-premise',
    },
    relatedGuides: [
      { href: '/guias/modelos-ia-locales-empresas/', label: 'Ollama vs vLLM en empresa' },
      { href: '/guias/llm-open-source-empresas/', label: 'Operación de LLM open source' },
    ],
  },
  {
    id: 'tco-ia',
    name: 'TCO (Coste Total de Propiedad) en IA',
    group: 'Cloud e IA privada',
    shortDefinition:
      'Suma real de tokens o licencias por usuario, GPU o cómputo fijo, almacenamiento vectorial, observabilidad y horas de mantenimiento necesarias para operar un sistema en producción durante 12 meses.',
    pymeTakeaway:
      'En una PYME con tráfico moderado (50 € a 400 €/mes en APIs gestionadas), una GPU dedicada fija suele salir bastante más cara hasta superar cierto umbral mensual.',
    relatedService: {
      href: '/servicios/ia-open-source-privada/',
      label: 'Análisis TCO e IA privada',
    },
    relatedGuides: [
      { href: '/guias/llm-open-source-vs-api-propietaria/', label: 'Punto de equilibrio open source vs API' },
      { href: '/guias/copilot-studio-vs-microsoft-foundry/', label: 'Costes de Copilot Studio frente a Foundry' },
    ],
  },
  {
    id: 'vpc-service-controls',
    name: 'Perímetro VPC Service Controls',
    group: 'Cloud e IA privada',
    shortDefinition:
      'Control de seguridad perimetral de Google Cloud que restringe el intercambio de datos entre servicios como Vertex AI, Cloud Storage y redes externas incluso ante credenciales válidas.',
    pymeTakeaway:
      'Actúa como barrera contra la exfiltración de documentos desde el proyecto cloud sin necesidad de montar toda la plataforma en servidores físicos propios.',
    relatedService: {
      href: '/servicios/google-cloud-vertex-ai/',
      label: 'Arquitectura en Google Cloud Vertex AI',
    },
    relatedGuides: [
      { href: '/guias/vertex-ai-arquitectura/', label: 'Arquitectura modular de Vertex AI' },
      { href: '/guias/microsoft-foundry-vs-vertex-ai/', label: 'Foundry VNet vs Vertex AI VPC' },
    ],
  },
  {
    id: 'guardrails',
    name: 'Guardrails (barreras técnicas de entrada y salida)',
    group: 'Gobierno, seguridad y AI Act',
    shortDefinition:
      'Validadores deterministas y clasificadores que filtran datos personales (PII), esquemas JSON inválidos, alucinaciones sin fuente o llamadas fuera de política antes y después de consultar al modelo.',
    pymeTakeaway:
      'Son mucho más fiables que añadir más instrucciones de cortesía dentro del prompt del sistema y permiten bloquear despliegues en pruebas automáticas.',
    relatedService: {
      href: '/servicios/seguridad-inteligencia-artificial/',
      label: 'Seguridad en inteligencia artificial',
    },
    relatedGuides: [
      { href: '/guias/seguridad-agentes-ia/', label: 'Permisos y control en agentes' },
      { href: '/guias/arquitectura-agentes-ia/', label: 'Capas de guardrails y telemetría' },
    ],
  },
  {
    id: 'prompt-injection',
    name: 'Inyección de prompt (Prompt Injection)',
    group: 'Gobierno, seguridad y AI Act',
    wikidata: 'https://www.wikidata.org/wiki/Q116737628',
    shortDefinition:
      'Vulnerabilidad por la cual instrucciones maliciosas incluidas en entradas del usuario o escondidas en documentos y páginas web consultadas desvían el comportamiento previsto de un modelo o agente.',
    pymeTakeaway:
      'La defensa real combina separación de datos no fiables, mínimo privilegio en herramientas, prefiltrado de permisos y confirmación humana en acciones críticas.',
    relatedService: {
      href: '/servicios/seguridad-inteligencia-artificial/',
      label: 'Seguridad en inteligencia artificial',
    },
    relatedGuides: [
      { href: '/guias/owasp-llm-top-10-prompt-injection/', label: 'OWASP Top 10 LLM y mitigaciones' },
      { href: '/guias/seguridad-agentes-ia/', label: 'Blindaje de herramientas agénticas' },
    ],
  },
  {
    id: 'sgia',
    name: 'SGIA (ISO/IEC 42001)',
    group: 'Gobierno, seguridad y AI Act',
    wikidata: 'https://www.wikidata.org/wiki/Q138351903',
    shortDefinition:
      'Sistema de Gestión de Inteligencia Artificial definido en la norma internacional ISO/IEC 42001 para establecer políticas, evaluación de impacto, inventario técnico y mejora continua sobre sistemas con IA.',
    pymeTakeaway:
      'Permite ordenar evidencias reales desde repositorios Git y trazas de producción antes de contratar una entidad acreditada de certificación.',
    relatedService: {
      href: '/servicios/certificacion-iso-42001-ia/',
      label: 'Preparación ISO/IEC 42001',
    },
    relatedGuides: [
      { href: '/guias/iso-42001-guia-tecnica/', label: 'Mapa de controles Anexo A de ISO 42001' },
      { href: '/guias/gobernanza-inteligencia-artificial/', label: 'Modelo RACI de gobernanza IA' },
    ],
  },
  {
    id: 'ai-act',
    name: 'Reglamento Europeo de IA (AI Act)',
    group: 'Gobierno, seguridad y AI Act',
    wikidata: 'https://www.wikidata.org/wiki/Q108456694',
    shortDefinition:
      'Reglamento (UE) 2024/1689 que clasifica los sistemas de inteligencia artificial según nivel de riesgo y fija obligaciones de transparencia, registro técnico y supervisión humana en la Unión Europea.',
    pymeTakeaway:
      'En España la autoridad supervisora es la AESIA y sus obligaciones por calendario alcanzan también a PYMEs que implanten software de IA comercial como deployers.',
    relatedService: {
      href: '/servicios/gobierno-seguridad-ia/',
      label: 'Gobierno y seguridad de IA',
    },
    relatedGuides: [
      { href: '/guias/reglamento-inteligencia-artificial-empresas/', label: 'AI Act por niveles de riesgo' },
      { href: '/guias/guias-aesia-cumplimiento-ia/', label: 'Resumen de las guías de la AESIA' },
    ],
  },
];
