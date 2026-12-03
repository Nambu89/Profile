// portfolio/src/data/talkEvents.ts
// Datos de cada evento que Sessionize no da y Google pide para un Event:
// modalidad, lugar exacto, organizador y entradas. Clave: el id del evento en
// talks.json (ese archivo lo reescribe el workflow mensual; este, no).
//
// Solo datos reales confirmados por Fernando. Un evento sin entrada aquí y sin
// ciudad en Sessionize se queda fuera del JSON-LD (ver scripts/lib/event-schema.mjs).
//
// Pendientes de confirmar (TODO Fernando): modalidad, lugar u organizador de
//   - 22946 Global Azure 2026
//   - 24218 Tenerife Summer Sessions 2026
//   - 21928 Tenerife Winter Sessions 2026
// y organizador y entradas de 25222 (Azure Tour Zaragoza) y 21296 (NetCoreConf Madrid).

export interface TalkEventExtra {
  /** 'offline' presencial, 'online' solo emisión, 'mixed' las dos. */
  attendance?: 'offline' | 'online' | 'mixed';
  /** Nombre del sitio (auditorio, campus...). */
  venue?: string;
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  /** ISO 3166-1 alfa-2, p. ej. 'ES'. */
  addressCountry?: string;
  /** Dónde se veía en línea, si no es la web del evento. */
  onlineUrl?: string;
  /** Página del evento, si no es la de Sessionize. */
  url?: string;
  organizer?: { name: string; url?: string; type?: 'Organization' | 'Person' };
  /** Solo si había entrada o inscripción. Gratis: price 0. */
  offers?: { price: number; priceCurrency: string; url: string; availability?: string; validFrom?: string };
}

export const talkEvents: Record<string, TalkEventExtra> = {};
