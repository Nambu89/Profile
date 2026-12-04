// portfolio/src/data/talkEvents.ts
// Datos de cada evento que Sessionize no da y Google pide para un Event:
// modalidad, lugar exacto, organizador y entradas. Clave: el id del evento en
// talks.json (ese archivo lo reescribe el workflow mensual; este, no).
//
// Solo datos reales confirmados por Fernando. Un evento sin entrada aquí y sin
// ciudad en Sessionize se queda fuera del JSON-LD (ver scripts/lib/event-schema.mjs).
//
// Pendientes de confirmar (TODO Fernando): sitio exacto y organizador de
// 22946 Global Azure 2026, y organizador y entradas del resto.

export interface TalkEventExtra {
  /** true si Sessionize lo da como confirmado pero Fernando no llegó a ir: no sale en la web. */
  hidden?: boolean;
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

// Confirmado por Fernando el 4 dic 2026.
export const talkEvents: Record<string, TalkEventExtra> = {
  // Global Azure 2026: presencial en Zaragoza.
  '22946': { attendance: 'offline', addressLocality: 'Zaragoza', addressCountry: 'ES' },
  // Tenerife Summer y Winter Sessions 2026: online.
  '24218': { attendance: 'online' },
  '21928': { attendance: 'online' },
  // NetCoreConf Madrid 2025: no fue (va a la de Barcelona).
  '21296': { hidden: true },
};

/** Lo que se pinta como lugar: la ciudad de Sessionize, la de aquí u «online». */
export function eventPlace(event: { id: string; location: string }, onlineLabel: string): string {
  const extra = talkEvents[event.id];
  if (extra?.attendance === 'online') return onlineLabel;
  return event.location || extra?.addressLocality || '';
}

/** Los eventos de Sessionize menos los marcados como `hidden`. */
export function visibleEvents<T extends { id: string }>(events: T[]): T[] {
  return events.filter((e) => !talkEvents[e.id]?.hidden);
}
