/**
 * Nodo schema.org Event para cada evento de /charlas y /en/talks. Puro, sin I/O:
 * se prueba con `node --test scripts/lib/event-schema.test.mjs`.
 *
 * Sessionize solo da nombre, fechas, una ciudad («Zaragoza, Spain», o vacío) y
 * una web. Google exige `location` en un Event, así que lo que falta se completa
 * a mano en src/data/talkEvents.ts, por id de evento, con datos reales.
 *
 * Regla: si no sabemos dónde fue (ni ciudad ni enlace de emisión), el evento NO
 * sale en el JSON-LD. Un Event sin location es un elemento «No válido» en Search
 * Console, y rellenarlo con una ubicación supuesta sería peor. Se sigue pintando
 * en la página: solo se queda fuera de los datos estructurados.
 */

const ATTENDANCE = {
    offline: 'https://schema.org/OfflineEventAttendanceMode',
    online: 'https://schema.org/OnlineEventAttendanceMode',
    mixed: 'https://schema.org/MixedEventAttendanceMode'
};

/** Sessionize escribe el país en inglés. Google prefiere el código ISO 3166-1. */
const COUNTRY_CODES = { spain: 'ES', españa: 'ES', portugal: 'PT' };

/** «Pozuelo de Alarcón, Spain» -> { addressLocality, addressCountry }. Vacío -> null. */
export function parseSessionizeLocation(location) {
    const parts = String(location ?? '').split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length === 0) return null;
    const country = parts.length > 1 ? parts[parts.length - 1] : '';
    const locality = parts.length > 1 ? parts.slice(0, -1).join(', ') : parts[0];
    return {
        addressLocality: locality,
        ...(country ? { addressCountry: COUNTRY_CODES[country.toLowerCase()] ?? country } : {})
    };
}

function postalAddress(event, extra) {
    const fromSessionize = parseSessionizeLocation(event.location) ?? {};
    const address = {
        ...(extra.streetAddress ? { streetAddress: extra.streetAddress } : {}),
        addressLocality: extra.addressLocality ?? fromSessionize.addressLocality,
        ...(extra.addressRegion ? { addressRegion: extra.addressRegion } : {}),
        ...(extra.postalCode ? { postalCode: extra.postalCode } : {}),
        addressCountry: extra.addressCountry ?? fromSessionize.addressCountry
    };
    if (!address.addressLocality) return null;
    if (!address.addressCountry) delete address.addressCountry;
    return { '@type': 'PostalAddress', ...address };
}

/**
 * @param {{ id: string, name: string, startDate: string, endDate: string, location: string, website: string }} event
 * @param {object | undefined} extra  entrada de src/data/talkEvents.ts para este id
 * @param {{ performer: object, description: string, image: string }} ctx
 * @returns {object | null} el nodo Event, o null si falta un dato obligatorio
 */
export function toEventNode(event, extra = {}, ctx) {
    const attendance = extra.attendance ?? (event.location ? 'offline' : undefined);
    if (!attendance || !ATTENDANCE[attendance]) return null;

    const locations = [];
    if (attendance !== 'online') {
        const address = postalAddress(event, extra);
        if (!address) return null;
        locations.push({
            '@type': 'Place',
            name: extra.venue ?? event.location ?? address.addressLocality,
            address
        });
    }
    if (attendance !== 'offline') {
        const url = extra.onlineUrl ?? event.website;
        if (!url) return null;
        locations.push({ '@type': 'VirtualLocation', url });
    }

    const url = extra.url ?? event.website;
    return {
        '@type': 'Event',
        name: event.name,
        description: ctx.description,
        startDate: event.startDate,
        endDate: event.endDate || event.startDate,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: ATTENDANCE[attendance],
        location: locations.length === 1 ? locations[0] : locations,
        image: [ctx.image],
        ...(url ? { url } : {}),
        performer: ctx.performer,
        ...(extra.organizer
            ? {
                organizer: {
                    '@type': extra.organizer.type ?? 'Organization',
                    name: extra.organizer.name,
                    ...(extra.organizer.url ? { url: extra.organizer.url } : {})
                }
            }
            : {}),
        // Solo si hay entrada real: precio (0 si es gratis), moneda y enlace.
        ...(extra.offers
            ? {
                offers: {
                    '@type': 'Offer',
                    price: extra.offers.price,
                    priceCurrency: extra.offers.priceCurrency,
                    url: extra.offers.url,
                    availability: extra.offers.availability ?? 'https://schema.org/InStock',
                    ...(extra.offers.validFrom ? { validFrom: extra.offers.validFrom } : {})
                }
            }
            : {})
    };
}
