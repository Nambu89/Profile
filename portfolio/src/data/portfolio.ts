/**
 * Portfolio Data - Single Source of Truth
 * Translatable fields use LocalizedString ({ es, en }), resolved via useLocalized().
 */

import type {
    PersonalInfo,
    SocialLink,
    Experience,
    Project,
    SkillGroup,
    Certification,
    EnterpriseCase,
    EnablementTrack
} from '../types';

// =========================================
// Personal Information
// =========================================

export const personalInfo: PersonalInfo = {
    name: 'Fernando Prada',
    title: 'AI Architect & Tech Lead',
    subtitle: 'Multi-agent systems, RAG and enterprise AI in production',
    location: 'Zaragoza, España',
    email: 'fernandopradagorge@gmail.com'
};

// =========================================
// Social Links
// =========================================

export const socialLinks: SocialLink[] = [
    {
        id: 'linkedin',
        name: 'LinkedIn',
        url: 'https://www.linkedin.com/in/fernandopradagorge/',
        icon: 'linkedin'
    },
    {
        id: 'github',
        name: 'GitHub',
        url: 'https://github.com/Nambu89',
        icon: 'github'
    },
    {
        id: 'email',
        name: 'Email',
        url: 'mailto:fernandopradagorge@gmail.com',
        icon: 'mail'
    }
];

// =========================================
// Experience Timeline
// =========================================

export const experiences: Experience[] = [
    {
        id: 'devoteam',
        company: 'Devoteam Drago SAU',
        role: {
            es: 'Tech Lead & AI Architect',
            en: 'Tech Lead & AI Architect'
        },
        startDate: new Date('2025-05-01'),
        endDate: null,
        description: {
            es: 'Liderando proyectos de inteligencia artificial y arquitectura de soluciones enterprise.',
            en: 'Leading artificial intelligence projects and enterprise solution architecture.'
        },
        highlights: [
            {
                es: 'Diseño de arquitecturas de sistemas multi-agente',
                en: 'Design of multi-agent system architectures'
            },
            {
                es: 'Implementación de soluciones RAG con OpenAI y Azure',
                en: 'Implementation of RAG solutions with OpenAI and Azure'
            },
            {
                es: 'Liderazgo técnico de equipos de desarrollo',
                en: 'Technical leadership of development teams'
            },
            {
                es: 'Consultoría en adopción de IA para empresas',
                en: 'Consulting on enterprise AI adoption'
            }
        ],
        technologies: ['OpenAI', 'Azure', 'FastAPI', 'React', 'LangChain', 'Multi-Agent Systems'],
        interview: {
            url: 'https://www.devoteam.com/es/equipo/fernando-prada-lider-tecnico-ia-devoteam/',
            source: 'Devoteam',
            quote: {
                es: 'Solo es imposible aquello que no se intenta. La regla del 1%: siempre un 1% mejor que ayer.',
                en: "The only thing that's impossible is what you don't attempt. The 1% rule: always 1% better than yesterday."
            }
        },
        type: 'tech'
    },
    {
        id: 'svan',
        company: 'Grupo SVAN',
        role: {
            es: 'Responsable Departamento Informática',
            en: 'Head of IT Department'
        },
        startDate: new Date('2024-07-01'),
        endDate: new Date('2025-05-01'),
        description: {
            es: 'Lideré la transformación digital del departamento IT, desarrollando soluciones de IA personalizadas.',
            en: 'I led the digital transformation of the IT department, developing custom AI solutions.'
        },
        highlights: [
            {
                es: 'Desarrollo de AmazonIA: Bot de sincronización con Shopping Feed',
                en: 'Development of AmazonIA: a synchronization bot for Shopping Feed'
            },
            {
                es: 'Creación del Asistente IA para el SAT (Servicio de Asistencia Técnica)',
                en: 'Creation of the AI Assistant for the Technical Support Service (SAT)'
            },
            {
                es: 'Automatización de procesos internos',
                en: 'Automation of internal processes'
            },
            {
                es: 'Gestión del equipo de IT',
                en: 'Management of the IT team'
            }
        ],
        technologies: ['Python', 'OpenAI', 'APIs', 'Automatización', 'SQL'],
        type: 'tech'
    },
    {
        id: 'gna',
        company: 'Grupo Nieto Adame (GNA)',
        role: {
            es: 'Administrativo',
            en: 'Administrative Officer'
        },
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-07-01'),
        description: {
            es: 'Transición del sector militar al mundo corporativo, adquiriendo experiencia en gestión administrativa.',
            en: 'Transition from the military to the corporate world, gaining experience in administrative management.'
        },
        highlights: [
            {
                es: 'Gestión administrativa y documental',
                en: 'Administrative and document management'
            },
            {
                es: 'Primeros pasos en el sector privado',
                en: 'First steps in the private sector'
            },
            {
                es: 'Desarrollo de habilidades organizativas',
                en: 'Development of organizational skills'
            }
        ],
        type: 'corporate'
    },
    {
        id: 'nuclio',
        company: 'Nuclio Digital School',
        role: {
            es: 'Máster en Data Science & AI',
            en: "Master's in Data Science & AI"
        },
        startDate: new Date('2023-09-01'),
        endDate: new Date('2024-04-01'),
        description: {
            es: 'Mi salto formal al mundo del dato y la IA, compaginado con el último tramo de la etapa militar. Es el punto de inflexión de toda la trayectoria posterior.',
            en: 'My formal jump into data and AI, combined with the last stretch of my military years. It is the turning point for everything that came after.'
        },
        highlights: [
            {
                es: 'Fundamentos de Machine Learning y Deep Learning',
                en: 'Machine Learning and Deep Learning foundations'
            },
            {
                es: 'Redes neuronales y predicción de series temporales',
                en: 'Neural networks and time series forecasting'
            },
            {
                es: 'Primeros sistemas de IA aplicados a problemas de negocio',
                en: 'First AI systems applied to business problems'
            }
        ],
        technologies: ['Python', 'Machine Learning', 'Deep Learning', 'Data Science'],
        type: 'education'
    },
    {
        id: 'asesor-financiero',
        company: 'Ejercicio independiente',
        role: {
            es: 'Asesor Financiero y Fiscal',
            en: 'Independent Financial & Tax Advisor'
        },
        startDate: new Date('2019-06-01'),
        endDate: new Date('2024-01-01'),
        description: {
            es: 'Compaginado con la etapa militar. Este background fiscal es el origen directo de Impuestify: conocía el problema desde dentro antes de construir la solución.',
            en: 'Alongside my military years. This tax background is where Impuestify came from: I knew the problem from the inside before building the solution.'
        },
        highlights: [
            {
                es: 'Gestión de IRPF e Impuesto de Sociedades',
                en: 'IRPF and corporate tax management'
            },
            {
                es: 'Trimestrales de autónomos',
                en: 'Quarterly returns for the self-employed'
            },
            {
                es: 'IRPF de despliegues en el extranjero de militares y guardias civiles',
                en: 'IRPF for overseas deployments of military and Guardia Civil personnel'
            },
            {
                es: 'Carteras de inversión en criptoactivos',
                en: 'Crypto investment portfolios'
            }
        ],
        type: 'corporate'
    },
    {
        id: 'ejercito',
        company: 'Ejército Español',
        role: {
            es: 'Militar Profesional',
            en: 'Professional Soldier'
        },
        startDate: new Date('2016-10-01'),
        endDate: new Date('2024-02-01'),
        description: {
            es: 'Más de 7 años de servicio en las Fuerzas Armadas Españolas, desarrollando disciplina, liderazgo y capacidad de trabajo bajo presión.',
            en: 'Over 7 years of service in the Spanish Armed Forces, developing discipline, leadership, and the ability to work under pressure.'
        },
        highlights: [
            {
                es: 'Liderazgo de equipos en situaciones de alta presión',
                en: 'Leading teams in high-pressure situations'
            },
            {
                es: 'Planificación estratégica y táctica',
                en: 'Strategic and tactical planning'
            },
            {
                es: 'Gestión de recursos y logística',
                en: 'Resource and logistics management'
            },
            {
                es: 'Trabajo en equipo y camaradería',
                en: 'Teamwork and camaraderie'
            },
            {
                es: 'Disciplina y compromiso con la excelencia',
                en: 'Discipline and commitment to excellence'
            }
        ],
        type: 'military'
    }
];

// =========================================
// Projects
// =========================================

export const projects: Project[] = [
    {
        id: 'impuestify',
        name: 'Impuestify',
        tagline: {
            es: 'Asistente Fiscal Inteligente',
            en: 'Intelligent Tax Assistant'
        },
        description: {
            es: 'Plataforma de asistencia fiscal con IA que utiliza RAG y sistemas multi-agente para responder consultas sobre normativa española. Cumple con AI Act y RGPD.',
            en: 'AI-powered tax assistance platform that uses RAG and multi-agent systems to answer questions about Spanish tax regulations. Compliant with the AI Act and GDPR.'
        },
        longDescription: {
            es: 'Impuestify es un asistente fiscal completo que combina el poder de GPT-5-mini con sistemas de recuperación de información (RAG) y una arquitectura multi-agente. Diseñado con seguridad enterprise desde el inicio: defensa en profundidad contra ataques LLM, cumplimiento normativo europeo y protección de datos sensibles.',
            en: 'Impuestify is a complete tax assistant that combines the power of GPT-5-mini with retrieval-augmented generation (RAG) and a multi-agent architecture. Designed with enterprise security from the start: defense in depth against LLM attacks, European regulatory compliance, and protection of sensitive data.'
        },
        technologies: ['FastAPI', 'React', 'OpenAI GPT-5-mini', 'Turso', 'Redis', 'Llama Guard', 'Multi-Agent Framework'],
        features: [
            'Cumplimiento AI Act y RGPD',
            'Protección contra Prompt Injection directo e indirecto',
            'Defensa contra SQL Injection y Jailbreak',
            'Moderación de contenido con Llama Guard 4',
            'Detección y protección de PII (datos personales)',
            'Sistema multi-agente con CoordinatorAgent, TaxAgent, PayslipAgent',
            'RAG con embeddings semánticos sobre normativa fiscal',
            'Cache semántico para optimización de costes'
        ],
        liveUrl: 'https://impuestify.com',
        status: 'production',
        highlighted: true,
        category: 'ai',
        demo: {
            // Use relative path to leverage Vite proxy (avoids CORS)
            apiUrl: '/api/demo/chat',
            icon: '🧾',
            welcome: {
                es: '👋 ¡Hola! Soy el asistente fiscal de **Impuestify**.\n\nPregúntame sobre IVA, IRPF, impuestos de sociedades, plazos fiscales, o cualquier duda tributaria.\n\n💡 Esta es una versión demo limitada.',
                en: '👋 Hi! I am the **Impuestify** tax assistant.\n\nAsk me about VAT, income tax, corporate tax, tax deadlines, or any other tax question.\n\n💡 This is a limited demo version.'
            },
            exampleQuestions: [
                {
                    es: '¿Cuándo se presenta el IVA trimestral?',
                    en: 'When is the quarterly VAT return due?'
                },
                {
                    es: '¿Qué es el modelo 303?',
                    en: 'What is Form 303?'
                },
                {
                    es: '¿Cómo funciona la deducción del IVA?',
                    en: 'How does VAT deduction work?'
                }
            ]
        },

        // Case Study Fields
        problem: {
            es: 'Las consultas fiscales requieren conocimiento técnico especializado, actualizaciones normativas constantes y alta precisión. Los sistemas tradicionales no escalan, y las soluciones de IA genérica carecen de seguridad enterprise y cumplimiento normativo europeo.',
            en: 'Tax queries require specialized technical knowledge, constant regulatory updates, and high accuracy. Traditional systems do not scale, and generic AI solutions lack enterprise security and European regulatory compliance.'
        },
        approach: {
            es: 'Diseñé una arquitectura multi-agente con RAG semántico sobre normativa fiscal española. Implementé defensa en profundidad (Llama Guard, prompt injection protection, PII detection) y cumplimiento completo de AI Act y RGPD desde el diseño inicial.',
            en: 'I designed a multi-agent architecture with semantic RAG over Spanish tax regulations. I implemented defense in depth (Llama Guard, prompt injection protection, PII detection) and full AI Act and GDPR compliance from the initial design.'
        },
        impact: [
            {
                es: '95%+ accuracy en consultas fiscales verificadas',
                en: '95%+ accuracy on verified tax queries'
            },
            {
                es: '100% cumplimiento AI Act y RGPD',
                en: '100% AI Act and GDPR compliance'
            },
            {
                es: 'Reducción 70% tiempo de respuesta vs consultoría tradicional',
                en: '70% faster response time vs. traditional consultancy'
            },
            {
                es: 'Protección multicapa contra ataques LLM en producción',
                en: 'Multi-layer protection against LLM attacks in production'
            }
        ],
        role: {
            es: 'AI Architect & Tech Lead - Diseño completo de arquitectura, implementación backend/frontend, seguridad y despliegue',
            en: 'AI Architect & Tech Lead - Full architecture design, backend/frontend implementation, security, and deployment'
        },
        constraints: ['Cumplimiento normativo estricto (AI Act, RGPD)', 'Protección de datos sensibles (PII)', 'Alta precisión requerida (fiscal compliance)']
    },
    {
        id: 'opoguardia',
        name: 'OpoGuardia',
        tagline: {
            es: 'Plataforma de Preparación con IA',
            en: 'AI-Powered Exam Preparation Platform'
        },
        description: {
            es: 'Sistema de preparación para oposiciones de Guardia Civil potenciado por IA. Diseñado con seguridad enterprise y cumplimiento RGPD.',
            en: 'AI-powered preparation system for the Guardia Civil competitive exams. Designed with enterprise security and GDPR compliance.'
        },
        longDescription: {
            es: 'OpoGuardia revoluciona la preparación de oposiciones con IA. Arquitectura segura con protección multicapa contra ataques LLM, cumplimiento normativo europeo (AI Act, RGPD), y sistema robusto de gestión de datos de estudiantes.',
            en: 'OpoGuardia revolutionizes competitive exam preparation with AI. Secure architecture with multi-layer protection against LLM attacks, European regulatory compliance (AI Act, GDPR), and a robust student data management system.'
        },
        technologies: ['FastAPI', 'React', 'OpenAI', 'Turso', 'Stripe', 'Google OAuth', 'Resend'],
        features: [
            'Cumplimiento AI Act y RGPD',
            'Defensa en profundidad contra ataques LLM',
            'Protección contra Prompt/SQL Injection',
            'Content Moderation y filtrado de Jailbreak',
            'Tutor IA con RAG sobre temario oficial',
            'Exámenes adaptativos por tema y dificultad',
            'Sistema multi-tenant para academias',
            'Dashboard de analytics para profesores'
        ],
        liveUrl: 'https://opoguardia.com',
        status: 'production',
        highlighted: true,
        category: 'ai',
        demo: {
            // Use relative path to leverage Vite proxy (avoids CORS)
            apiUrl: '/api/v1/demo/chat',
            icon: '🦅',
            welcome: {
                es: '👋 ¡Hola! Soy el tutor IA de **OpoGuardia**.\n\nPregúntame sobre el temario de Guardia Civil, funciones, organización, legislación, o cualquier duda sobre las oposiciones.\n\n💡 Esta es una versión demo limitada.',
                en: '👋 Hi! I am the **OpoGuardia** AI tutor.\n\nAsk me about the Guardia Civil syllabus, duties, organization, legislation, or anything about the competitive exams.\n\n💡 This is a limited demo version.'
            },
            exampleQuestions: [
                {
                    es: '¿Cuáles son las funciones de la Guardia Civil?',
                    en: 'What are the duties of the Guardia Civil?'
                },
                {
                    es: '¿Qué es el temario socio-cultural?',
                    en: 'What is the socio-cultural syllabus?'
                },
                {
                    es: '¿Cómo se estructura la organización territorial?',
                    en: 'How is the territorial organization structured?'
                }
            ]
        },

        // Case Study Fields
        problem: {
            es: 'La preparación de oposiciones tiene altos costes económicos, puede llegar a ser ineficiente y poco personalizada. Estudiantes necesitan feedback inmediato, exámenes adaptativos y tutorización 24/7. Las academias requieren escalabilidad multi-tenant con protección de datos personales.',
            en: 'Preparing for competitive exams involves high costs and can be inefficient and impersonal. Students need immediate feedback, adaptive exams, and 24/7 tutoring. Academies require multi-tenant scalability with personal data protection.'
        },
        approach: {
            es: 'Construí un tutor IA con RAG sobre temario oficial de Guardia Civil, exámenes adaptativos por dificultad, y arquitectura multi-tenant segura. Integración con Stripe para pagos, Google OAuth para autenticación, y sistema completo de analytics para profesores.',
            en: 'I built an AI tutor with RAG over the official Guardia Civil syllabus, difficulty-adaptive exams, and a secure multi-tenant architecture. Stripe integration for payments, Google OAuth for authentication, and a full analytics system for teachers.'
        },
        impact: [
            {
                es: 'Reducción 60% tiempo de preparación reportado',
                en: '60% reduction in reported preparation time'
            },
            {
                es: 'Multi-tenant en producción (academias + estudiantes)',
                en: 'Multi-tenant in production (academies + students)'
            },
            {
                es: 'Cumplimiento RGPD con datos personales',
                en: 'GDPR compliance with personal data'
            },
            {
                es: '100% uptime desde lanzamiento',
                en: '100% uptime since launch'
            }
        ],
        role: {
            es: 'Full-Stack AI Developer - Arquitectura completa, backend (FastAPI), frontend (React), integración pagos y analytics',
            en: 'Full-Stack AI Developer - Complete architecture, backend (FastAPI), frontend (React), payments integration, and analytics'
        },
        constraints: ['Protección de datos personales (RGPD)', 'Sistema multi-tenant seguro', 'Exámenes adaptativos con bajo coste LLM']
    },
    {
        id: 'amazonia',
        name: 'AmazonIA',
        tagline: {
            es: 'Bot de Sincronización E-commerce',
            en: 'E-commerce Synchronization Bot'
        },
        description: {
            es: 'Bot impulsado por IA para cargar productos en Shopping Feed mediante API y sincronización nocturna con CSV.',
            en: 'AI-powered bot that uploads products to Shopping Feed via API, with nightly CSV synchronization.'
        },
        technologies: ['Python', 'OpenAI', 'APIs', 'Automatización'],
        features: [
            'Sincronización automática de catálogos',
            'Procesamiento de productos con IA',
            'Integración API y CSV',
            'Programación de tareas nocturnas'
        ],
        githubUrl: 'https://github.com/Nambu89/AmazonIA',
        status: 'production',
        highlighted: false,
        category: 'automation'
    },
    {
        id: 'asistente-sat',
        name: 'Asistente IA SAT',
        tagline: {
            es: 'Asistente para Servicio Técnico',
            en: 'Technical Support Assistant'
        },
        description: {
            es: 'Asistente de IA para ayudar a los técnicos de servicio postventa en la resolución de incidencias de electrodomésticos.',
            en: 'AI assistant that helps after-sales service technicians resolve home appliance issues.'
        },
        technologies: ['Python', 'OpenAI', 'FastAPI'],
        features: [
            'Diagnóstico asistido por IA',
            'Base de conocimiento técnico',
            'Historial de incidencias',
            'Respuestas contextualizadas'
        ],
        githubUrl: 'https://github.com/Nambu89/Asistente-IA-SAT',
        status: 'production',
        highlighted: false,
        category: 'ai'
    },
    {
        id: 'agent-framework',
        name: 'Agent Framework Multi-system',
        tagline: {
            es: 'Framework para Sistemas Multi-Agente',
            en: 'Multi-Agent Systems Framework'
        },
        description: {
            es: 'Framework propio para orquestación de sistemas multi-agente con soporte para múltiples proveedores de LLM.',
            en: 'In-house framework for orchestrating multi-agent systems, with support for multiple LLM providers.'
        },
        technologies: ['Python', 'LangChain', 'OpenAI', 'Arquitectura de Agentes'],
        features: [
            'Orquestación de múltiples agentes',
            'Soporte para múltiples LLMs',
            'Gestión de contexto compartido',
            'Herramientas personalizables'
        ],
        githubUrl: 'https://github.com/Nambu89/Agent_Framwrok_Agent_Multisystem',
        status: 'development',
        highlighted: false,
        category: 'ai'
    }
];

// =========================================
// Enterprise Cases (anonimizados)
// =========================================

export const enterpriseCases: EnterpriseCase[] = [
    {
        id: 'ai-compliance-saas',
        name: {
            es: 'Plataforma SaaS multiagente de compliance para sistemas de IA',
            en: 'Multi-agent compliance SaaS platform for AI systems'
        },
        sector: { es: 'RegTech / Gobierno de IA', en: 'RegTech / AI governance' },
        type: { es: 'Producto SaaS B2B', en: 'B2B SaaS product' },
        problem: {
            es: 'Medir si un sistema de IA cumple los marcos regulatorios europeos y nacionales se hace con cuestionarios declarativos: el resultado depende de lo que alguien afirma, no de lo que el sistema hace de verdad.',
            en: 'Measuring whether an AI system complies with European and national regulatory frameworks is done through declarative questionnaires: the result depends on what someone claims, not on what the system actually does.'
        },
        architecture: {
            es: 'Sistema multiagente que analiza artefactos reales del proyecto —código fuente, documentación, modelos y evidencias técnicas— con evaluación por dimensiones. Cada dimensión emite score de cumplimiento, evidencias detectadas, gaps priorizados y la referencia normativa que los sustenta.',
            en: "A multi-agent system that analyses the project's real artefacts — source code, documentation, models and technical evidence — with dimension-by-dimension assessment. Each dimension emits a compliance score, detected evidence, prioritised gaps and the regulatory reference behind them."
        },
        impact: [
            {
                es: 'Informe ejecutivo con porcentaje global de cumplimiento y desglose por áreas',
                en: 'Executive report with an overall compliance percentage and a breakdown by area'
            },
            {
                es: 'Exposición potencial al riesgo cuantificada, no estimada a ojo',
                en: 'Potential risk exposure quantified rather than eyeballed'
            },
            {
                es: 'Plan de adaptación accionable y priorizado por impacto',
                en: 'Actionable adaptation plan, prioritised by impact'
            },
            {
                es: 'Evaluación sobre evidencia real del proyecto, no sobre formularios',
                en: "Assessment grounded in the project's real evidence, not in forms"
            }
        ],
        stack: ['Azure AI Foundry', 'Multi-Agent', 'Python', 'FastAPI', 'React', 'Scoring Engine'],
        keywords: ['AI compliance', 'multi-agent architecture', 'enterprise AI governance', 'traceability', 'AI Act readiness', 'scoring engine', 'evidence-based assessment'],
        featured: true
    },
    {
        id: 'bi-migration-platform',
        name: {
            es: 'Plataforma multiagente de migración analítica entre ecosistemas BI',
            en: 'Multi-agent analytics migration platform across BI ecosystems'
        },
        sector: { es: 'Analítica / Modernización BI', en: 'Analytics / BI modernisation' },
        type: { es: 'Plataforma de migración analítica', en: 'Analytics migration platform' },
        problem: {
            es: 'Migrar activos analíticos entre ecosistemas BI no es mover datos: hay que interpretar estructuras, lógica de transformación, expresiones, modelos y visualizaciones del sistema origen. A mano no escala y se pierde lógica por el camino.',
            en: "Migrating analytics assets across BI ecosystems is not about moving data: you have to interpret the source system's structures, transformation logic, expressions, models and visualisations. Doing it by hand does not scale and logic gets lost along the way."
        },
        architecture: {
            es: 'Pipeline multiagente por fases —discovery, interpretación del origen, traducción de lógica, generación del modelo, creación de salidas compatibles y verificación técnica final— con parser propio de formatos complejos y validación determinista post-build.',
            en: 'A phased multi-agent pipeline — discovery, source interpretation, logic translation, model generation, compatible output creation and final technical verification — with a custom parser for complex formats and deterministic post-build validation.'
        },
        impact: [
            {
                es: 'Traduce lógica analítica entre ecosistemas, no solo datos',
                en: 'Translates analytics logic across ecosystems, not just data'
            },
            {
                es: 'Validación determinista post-build: el resultado se verifica, no se supone',
                en: 'Deterministic post-build validation: the result is verified, not assumed'
            },
            {
                es: 'Interfaz para seguir el pipeline y revisar el output fase a fase',
                en: 'An interface to follow the pipeline and review the output phase by phase'
            },
            {
                es: 'Heurística, parsing y LLMs combinados según lo que cada fase necesita',
                en: 'Heuristics, parsing and LLMs combined according to what each phase needs'
            }
        ],
        stack: ['Multi-Agent', 'Python', 'Power BI', 'Microsoft Fabric', 'Custom Parser', 'Deterministic Validation'],
        keywords: ['analytics migration', 'multi-agent pipeline', 'semantic model generation', 'deterministic validation', 'Power BI engineering', 'BI modernization'],
        featured: true
    },
    {
        id: 'multicloud-doc-platform',
        name: {
            es: 'Sistema multiagente multicloud para generación documental compleja',
            en: 'Multicloud multi-agent system for complex document generation'
        },
        sector: { es: 'Automatización documental enterprise', en: 'Enterprise document automation' },
        type: { es: 'Plataforma documental', en: 'Document platform' },
        problem: {
            es: 'Generar documentos de negocio complejos a partir de muchas fuentes documentales es lento, repetitivo y sale distinto según quién lo haga.',
            en: 'Generating complex business documents from many document sources is slow, repetitive, and comes out different depending on who does it.'
        },
        architecture: {
            es: 'Agentes especializados coordinados vía Agent-to-Agent sobre varios proveedores cloud y múltiples modelos, con routing por coste, calidad y disponibilidad. Cubre ingesta documental, priorización de fuentes, recuperación contextual y generación especializada, con concurrencia y streaming en la interfaz operativa.',
            en: 'Specialised agents coordinated Agent-to-Agent across several cloud providers and multiple models, with routing by cost, quality and availability. It covers document ingestion, source prioritisation, contextual retrieval and specialised generation, with concurrency and streaming in the operational interface.'
        },
        impact: [
            {
                es: 'Routing entre proveedores y modelos según coste, calidad y disponibilidad',
                en: 'Routing across providers and models by cost, quality and availability'
            },
            {
                es: 'Coordinación Agent-to-Agent entre agentes especializados',
                en: 'Agent-to-Agent coordination between specialised agents'
            },
            {
                es: 'Menos retrabajo manual en procesos documentales intensivos',
                en: 'Less manual rework in document-intensive processes'
            },
            {
                es: 'Output consistente entre equipos y personas',
                en: 'Consistent output across teams and people'
            }
        ],
        stack: ['Multi-Agent', 'A2A', 'Multicloud', 'Azure AI Foundry', 'Python', 'Streaming'],
        keywords: ['document automation', 'multi-agent orchestration', 'multicloud AI', 'A2A', 'routing by cost and quality', 'enterprise workflow automation'],
        featured: true
    },
    {
        id: 'bi-governance-agents',
        name: {
            es: 'Sistema multiagente de gobierno e ingeniería sobre Power BI / Fabric',
            en: 'Multi-agent governance and engineering system for Power BI / Fabric'
        },
        sector: { es: 'Gobierno BI enterprise', en: 'Enterprise BI governance' },
        type: { es: 'Plataforma enterprise multiagente', en: 'Enterprise multi-agent platform' },
        problem: {
            es: 'El ecosistema Power BI / Fabric de una gran organización acumula deuda técnica: naming inconsistente, modelos semánticos lentos, DAX ineficiente, documentación desactualizada y gobierno de KPIs difuso. Un asistente aislado no arregla eso.',
            en: "A large organisation's Power BI / Fabric ecosystem accumulates technical debt: inconsistent naming, slow semantic models, inefficient DAX, stale documentation and blurry KPI governance. A standalone assistant does not fix that."
        },
        architecture: {
            es: 'Plan de adopción de agentes para el área BI con despliegue progresivo y priorización por retorno visible. Catálogo de agentes especializados por capa: demanda (copilot de dashboards, diseño de mockups), planificación (estimación de esfuerzo), desarrollo (validación de modelo, optimización DAX, refactorización semántica, análisis de relaciones), diseño (UX/UI, layout del modelo), calidad y gobierno (consistencia de KPIs, seguridad RLS/OLS), despliegue y operación (Dev→Test→Prod, dependencias del dataset, analítica de uso) y gobierno documental (diccionario de datos y documentación técnica automática).',
            en: 'An agent adoption plan for the BI area, with progressive rollout prioritised by visible return. A catalogue of specialised agents by layer: demand (dashboard copilot, mockup design), planning (effort estimation), development (model validation, DAX optimisation, semantic refactoring, relationship analysis), design (dashboard UX/UI, model layout), quality and governance (KPI consistency, RLS/OLS security), deployment and operations (Dev→Test→Prod, dataset dependencies, usage analytics) and document governance (automatic data dictionary and technical documentation).'
        },
        impact: [
            {
                es: 'Q1 — quick wins: estimación de esfuerzo, validación de modelos y documentación automática sobre 1-2 modelos críticos',
                en: 'Q1 — quick wins: effort estimation, model validation and automatic documentation on 1-2 critical models'
            },
            {
                es: 'Q2 — optimización técnica: DAX, refactorización semántica y análisis de relaciones para bajar deuda técnica',
                en: 'Q2 — technical optimisation: DAX, semantic refactoring and relationship analysis to cut technical debt'
            },
            {
                es: 'Q3 — gobierno: mockups, UX/UI, layout, consistencia de KPIs y seguridad de roles',
                en: 'Q3 — governance: mockups, UX/UI, layout, KPI consistency and role security'
            },
            {
                es: 'Q4 — escalado: despliegue, dependencias y analítica de uso para industrializar la operación',
                en: 'Q4 — scaling: deployment, dependencies and usage analytics to industrialise operations'
            }
        ],
        stack: ['Multi-Agent', 'Microsoft Fabric', 'Power BI', 'XMLA / TOM', 'DAX', 'Azure AI Foundry'],
        keywords: ['Power BI governance', 'Microsoft Fabric', 'semantic model engineering', 'multi-agent enterprise platform', 'DAX optimization', 'model validation', 'BI DevOps', 'KPI governance', 'RLS / OLS', 'analytics operations'],
        featured: true
    },
    {
        id: 'industrial-multimodal-demo',
        name: {
            es: 'Demo industrial multimodal para I+D',
            en: 'Industrial multimodal demo for R&D'
        },
        sector: { es: 'Industrial / I+D', en: 'Industrial / R&D' },
        type: { es: 'Demo avanzada / innovación aplicada', en: 'Advanced demo / applied innovation' },
        problem: {
            es: 'Los equipos de I+D trabajan sobre corpus técnicos grandes y heterogéneos donde lo útil está enterrado en figuras, tablas y documentos en varios idiomas.',
            en: 'R&D teams work over large, heterogeneous technical corpora where what matters is buried in figures, tables and documents in several languages.'
        },
        architecture: {
            es: 'Búsqueda avanzada, procesamiento documental, comprensión multimodal y agentes para consulta contextual sobre Azure AI Foundry. No es un chatbot genérico: cada respuesta mantiene el vínculo con el documento de origen.',
            en: 'Advanced search, document processing, multimodal understanding and agents for contextual querying on Azure AI Foundry. Not a generic chatbot: every answer keeps the link back to its source document.'
        },
        impact: [
            {
                es: 'Navegación de corpus técnicos complejos sin perder el hilo',
                en: 'Navigation of complex technical corpora without losing the thread'
            },
            {
                es: 'Comprensión de figuras y tablas, no solo de texto plano',
                en: 'Understanding of figures and tables, not just plain text'
            },
            {
                es: 'Trabajo multilingüe sobre el mismo corpus',
                en: 'Multilingual work over the same corpus'
            },
            {
                es: 'Trazabilidad documental en cada respuesta',
                en: 'Document traceability in every answer'
            }
        ],
        stack: ['Azure AI Foundry', 'Multimodal', 'Azure AI Search', 'Multi-Agent', 'Python'],
        keywords: ['multimodal RAG', 'industrial AI', 'Azure AI Foundry', 'document intelligence', 'multilingual retrieval', 'traceability'],
        featured: false
    },
    {
        id: 'resilient-doc-pipeline',
        name: {
            es: 'Pipeline documental resiliente para expedientes complejos',
            en: 'Resilient document pipeline for complex case files'
        },
        sector: { es: 'Rescate arquitectónico', en: 'Architectural rescue' },
        type: { es: 'Refactorización crítica', en: 'Critical refactoring' },
        problem: {
            es: 'Un pipeline documental acumulaba el texto bruto de múltiples PDFs en memoria y lo pasaba como payload excesivo a los servicios siguientes. Frágil, caro y con techo de escala.',
            en: 'A document pipeline accumulated the raw text of multiple PDFs in memory and passed it as an oversized payload to downstream services. Fragile, expensive and capped in scale.'
        },
        architecture: {
            es: 'Rediseño desacoplado: consolidación de texto por expediente, artefactos intermedios persistentes, separación entre extracción y resumido, captura de metadatos estructurados desde el origen y migración a modelos más eficientes.',
            en: 'A decoupled redesign: text consolidated per case file, persistent intermediate artefacts, extraction split from summarisation, structured metadata captured at the source, and migration to more efficient models.'
        },
        impact: [
            {
                es: 'De arquitectura frágil a mantenible y preparada para escalar',
                en: 'From a fragile architecture to a maintainable one, ready to scale'
            },
            {
                es: 'Extracción y resumido desacoplados: cada uno falla y se reintenta por separado',
                en: 'Extraction and summarisation decoupled: each fails and retries on its own'
            },
            {
                es: 'Artefactos intermedios persistentes en vez de estado en memoria',
                en: 'Persistent intermediate artefacts instead of in-memory state'
            },
            {
                es: 'Coste por expediente reducido al migrar a modelos más eficientes',
                en: 'Cost per case file reduced by migrating to more efficient models'
            }
        ],
        stack: ['Python', 'Azure', 'Blob Storage', 'Document Processing', 'Architecture Refactor'],
        keywords: ['architecture refactor', 'document pipeline', 'resilience', 'cost optimization', 'decoupling'],
        featured: false
    },
    {
        id: 'traceable-doc-system',
        name: {
            es: 'Sistema documental especializado con trazabilidad fuerte',
            en: 'Specialised document system with strong traceability'
        },
        sector: { es: 'Legal-tech / Knowledge systems', en: 'Legal-tech / Knowledge systems' },
        type: { es: 'Sistema de conocimiento documental', en: 'Document knowledge system' },
        problem: {
            es: 'Sobre un expediente grande y heterogéneo la dificultad no es recuperar contenido: es separar señal de ruido y sostener cada afirmación del resumen con su fuente.',
            en: 'Over a large, heterogeneous case file the difficulty is not retrieving content: it is separating signal from noise and backing every statement in the summary with its source.'
        },
        architecture: {
            es: 'Clasificación documental, selección de documentos clave, síntesis estructurada y vínculo explícito entre cada afirmación y su evidencia. Devuelve dos artefactos: índice estructurado del expediente y resumen ejecutivo trazable.',
            en: 'Document classification, key-document selection, structured synthesis and an explicit link between every statement and its evidence. It returns two artefacts: a structured index of the case file and a traceable executive summary.'
        },
        impact: [
            {
                es: 'Índice estructurado del expediente completo',
                en: 'Structured index of the full case file'
            },
            {
                es: 'Resumen ejecutivo con trazabilidad afirmación → fuente',
                en: 'Executive summary with statement → source traceability'
            },
            {
                es: 'Filtrado de señal frente a ruido sobre corpus grandes',
                en: 'Signal-versus-noise filtering over large corpora'
            },
            {
                es: 'Ninguna afirmación sin evidencia detrás',
                en: 'No statement without evidence behind it'
            }
        ],
        stack: ['RAG', 'Azure AI Search', 'Python', 'Document Classification', 'Traceability'],
        keywords: ['legal tech', 'document synthesis', 'traceability', 'large corpus retrieval', 'structured index'],
        featured: false
    }
];

// =========================================
// Enablement / Technical Leadership
// =========================================

export const enablementTracks: EnablementTrack[] = [
    {
        id: 'foundry-workshops',
        title: {
            es: 'Workshops de Azure AI Foundry, Terraform y despliegue enterprise',
            en: 'Azure AI Foundry, Terraform and enterprise deployment workshops'
        },
        description: {
            es: 'Diseño e imparto workshops técnicos para equipos que necesitan aterrizar IA en Azure. No son sesiones teóricas: se conectan a problemas reales de adopción, infraestructura, permisos y automatización.',
            en: 'I design and deliver technical workshops for teams that need to land AI on Azure. Not abstract theory sessions: they connect to real problems of adoption, infrastructure, permissions and automation.'
        },
        topics: [
            { es: 'Azure AI Foundry', en: 'Azure AI Foundry' },
            { es: 'Despliegue de modelos', en: 'Model deployment' },
            { es: 'Permisos y roles', en: 'Permissions and roles' },
            { es: 'OIDC / Workload Identity Federation', en: 'OIDC / Workload Identity Federation' },
            { es: 'Terraform', en: 'Terraform' },
            { es: 'Azure Pipelines', en: 'Azure Pipelines' },
            { es: 'Despliegue reproducible', en: 'Reproducible deployment' }
        ]
    }
];

// =========================================
// Skills
// =========================================

export const skillGroups: SkillGroup[] = [
    {
        category: 'ai',
        title: 'AI & Generative AI',
        skills: [
            { id: 'openai', name: 'OpenAI / Anthropic / Gemini / Meta / Open Source LLMs', category: 'ai', level: 'expert' },
            { id: 'azure-openai', name: 'Azure OpenAI Service', category: 'ai', level: 'expert' },
            { id: 'rag', name: 'RAG Systems', category: 'ai', level: 'expert' },
            { id: 'multiagent', name: 'Multi-Agent Systems', category: 'ai', level: 'expert' },
            { id: 'langchain', name: 'LangChain', category: 'ai', level: 'advanced' },
            { id: 'embeddings', name: 'Embeddings & Vector DB', category: 'ai', level: 'expert' },
            { id: 'prompt', name: 'Prompt Engineering', category: 'ai', level: 'expert' },
            { id: 'llama', name: 'Llama Guard / Content Mod', category: 'ai', level: 'advanced' }
        ]
    },
    {
        category: 'backend',
        title: 'Backend & APIs',
        skills: [
            { id: 'python', name: 'Python', category: 'backend', level: 'expert' },
            { id: 'fastapi', name: 'FastAPI', category: 'backend', level: 'expert' },
            { id: 'flask', name: 'Flask', category: 'backend', level: 'advanced' },
            { id: 'turso', name: 'Turso / SQLite', category: 'backend', level: 'advanced' },
            { id: 'postgresql', name: 'PostgreSQL', category: 'backend', level: 'advanced' },
            { id: 'redis', name: 'Redis / Upstash', category: 'backend', level: 'advanced' },
            { id: 'stripe', name: 'Stripe API', category: 'backend', level: 'advanced' }
        ]
    },
    {
        category: 'frontend',
        title: 'Frontend',
        skills: [
            { id: 'react', name: 'React', category: 'frontend', level: 'advanced' },
            { id: 'typescript', name: 'TypeScript', category: 'frontend', level: 'advanced' },
            { id: 'vite', name: 'Vite', category: 'frontend', level: 'advanced' },
            { id: 'css', name: 'CSS / Tailwind', category: 'frontend', level: 'advanced' },
            { id: 'threejs', name: 'Three.js / R3F', category: 'frontend', level: 'intermediate' }
        ]
    },
    {
        category: 'cloud',
        title: 'Cloud & Azure',
        skills: [
            { id: 'azure', name: 'Microsoft Azure', category: 'cloud', level: 'advanced' },
            { id: 'azure-ai', name: 'Azure AI Foundry', category: 'cloud', level: 'advanced' },
            { id: 'railway', name: 'Railway', category: 'cloud', level: 'advanced' },
            { id: 'cloudflare', name: 'Cloudflare', category: 'cloud', level: 'advanced' },
            { id: 'docker', name: 'Docker', category: 'cloud', level: 'intermediate' }
        ]
    },
    {
        category: 'tools',
        title: 'Tools & Leadership',
        skills: [
            { id: 'git', name: 'Git / GitHub', category: 'tools', level: 'expert' },
            { id: 'testing', name: 'Testing (Pytest)', category: 'tools', level: 'advanced' },
            { id: 'leadership', name: 'Tech Leadership', category: 'tools', level: 'expert' },
            { id: 'architecture', name: 'Solution Architecture', category: 'tools', level: 'expert' }
        ]
    }
];

// =========================================
// Certifications
// =========================================

export const certifications: Certification[] = [
    {
        id: 'ai-102',
        name: 'Azure AI Engineer Associate',
        issuer: 'Microsoft',
        date: { es: 'Diciembre 2025', en: 'December 2025' },
        credentialUrl: 'https://learn.microsoft.com/api/credentials/share/es-es/FernandoPrada-9858/B2807D412F82FE43?sharingId',
        featured: true
    },
    {
        id: 'genai-semantic',
        name: 'Generative AI with Azure OpenAI & Semantic Kernel',
        issuer: 'Microsoft Applied Skills',
        date: { es: 'Enero 2026', en: 'January 2026' },
        credentialUrl: 'https://learn.microsoft.com/api/credentials/share/es-es/FernandoPrada-9858/17C0975530FC28BB?sharingId',
        featured: true
    },
    {
        id: 'nlp-azure',
        name: 'NLP with Azure AI Language',
        issuer: 'Microsoft Applied Skills',
        date: { es: 'Enero 2026', en: 'January 2026' },
        credentialUrl: 'https://learn.microsoft.com/api/credentials/share/es-es/FernandoPrada-9858/86A8D579E658AA8F?sharingId',
        featured: false
    },
    {
        id: 'ai-900',
        name: 'Azure AI Fundamentals',
        issuer: 'Microsoft',
        date: { es: 'Julio 2025', en: 'July 2025' },
        featured: false
    },
    {
        id: 'devoteam-ai3',
        name: 'AI Engineer Level 3',
        issuer: 'Devoteam',
        date: { es: 'Diciembre 2025', en: 'December 2025' },
        featured: false
    }
];
