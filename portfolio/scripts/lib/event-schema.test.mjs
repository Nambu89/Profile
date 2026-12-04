import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSessionizeLocation, toEventNode } from './event-schema.mjs';

const ctx = {
    performer: { '@type': 'Person', name: 'Fernando Prada Gorgé' },
    description: 'Ponencia',
    image: 'https://example.com/og.jpg'
};

const base = { id: '1', name: 'Evento', startDate: '2026-10-17', endDate: '2026-10-17', location: '', website: 'https://evento.example' };

test('parseSessionizeLocation separa ciudad y país, y pasa el país a ISO', () => {
    assert.deepEqual(parseSessionizeLocation('Pozuelo de Alarcón, Spain'), { addressLocality: 'Pozuelo de Alarcón', addressCountry: 'ES' });
    assert.deepEqual(parseSessionizeLocation('Zaragoza'), { addressLocality: 'Zaragoza' });
    assert.equal(parseSessionizeLocation(''), null);
});

test('sin ubicación ni datos a mano, el evento no sale en el JSON-LD', () => {
    assert.equal(toEventNode(base, undefined, ctx), null);
});

test('con ciudad de Sessionize es presencial, con Place y PostalAddress', () => {
    const node = toEventNode({ ...base, location: 'Zaragoza, Spain' }, undefined, ctx);
    assert.equal(node.eventAttendanceMode, 'https://schema.org/OfflineEventAttendanceMode');
    assert.equal(node.location['@type'], 'Place');
    assert.deepEqual(node.location.address, { '@type': 'PostalAddress', addressLocality: 'Zaragoza', addressCountry: 'ES' });
    assert.equal(node.performer.name, 'Fernando Prada Gorgé');
    assert.ok(node.description && node.image.length === 1);
    assert.equal(node.offers, undefined, 'sin datos de entrada no se inventa un Offer');
    assert.equal(node.organizer, undefined);
});

test('online usa VirtualLocation con la web del evento', () => {
    const node = toEventNode(base, { attendance: 'online' }, ctx);
    assert.equal(node.eventAttendanceMode, 'https://schema.org/OnlineEventAttendanceMode');
    assert.deepEqual(node.location, { '@type': 'VirtualLocation', url: 'https://evento.example' });
});

test('mixto lleva las dos ubicaciones', () => {
    const node = toEventNode(base, { attendance: 'mixed', venue: 'Auditorio', addressLocality: 'Santa Cruz de Tenerife', addressCountry: 'ES' }, ctx);
    assert.equal(node.location.length, 2);
    assert.equal(node.location[0].name, 'Auditorio');
});

test('presencial sin ciudad conocida no sale', () => {
    assert.equal(toEventNode(base, { attendance: 'offline' }, ctx), null);
});

test('organizer y offers solo con datos reales', () => {
    const node = toEventNode({ ...base, location: 'Madrid, Spain' }, {
        organizer: { name: 'Org', url: 'https://org.example' },
        offers: { price: 0, priceCurrency: 'EUR', url: 'https://entradas.example' }
    }, ctx);
    assert.deepEqual(node.organizer, { '@type': 'Organization', name: 'Org', url: 'https://org.example' });
    assert.equal(node.offers.price, 0);
    assert.equal(node.offers.priceCurrency, 'EUR');
});

test('presencial con la ciudad a mano y sin ciudad en Sessionize usa esa ciudad como nombre', () => {
    const node = toEventNode(base, { attendance: 'offline', addressLocality: 'Zaragoza', addressCountry: 'ES' }, ctx);
    assert.equal(node.location.name, 'Zaragoza');
    assert.equal(node.location.address.addressCountry, 'ES');
});
