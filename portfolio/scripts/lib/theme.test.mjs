/**
 * Guardia del tema. Lee variables.css REAL: si alguien añade un token de color
 * al tema oscuro y olvida su versión clara, el modo claro se rompe en silencio
 * (hereda el valor oscuro y pinta, por ejemplo, una barra negra sobre blanco).
 * Pasó al implementarlo: --nav-bg entró solo en el tema claro y el oscuro se
 * quedó sin fondo de navbar.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const CSS = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src/styles/variables.css'),
    'utf8'
);

/** Tokens que a propósito NO se redefinen en claro, con el motivo. */
const INTENTIONALLY_SHARED = {
    // El relleno lima no cambia entre temas, así que lo que va encima tampoco.
    // Seguir al tema aquí daría texto casi blanco sobre lima (1.16:1).
    '--color-on-accent-electric': 'texto sobre el relleno lima: oscuro en ambos temas',
};

function blockOf(selector) {
    const i = CSS.indexOf(selector);
    assert.ok(i !== -1, `no encuentro el bloque ${selector}`);
    const start = CSS.indexOf('{', i);
    let depth = 0, j = start;
    for (; j < CSS.length; j++) {
        if (CSS[j] === '{') depth++;
        else if (CSS[j] === '}' && --depth === 0) break;
    }
    return CSS.slice(start, j);
}

const tokensOf = (block) =>
    new Set([...block.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));

const dark = tokensOf(blockOf(':root {'));
const light = tokensOf(blockOf(":root[data-theme='light']"));

/** Lo que cambia con el tema: colores, superficies, sombras, efectos. */
const isThemed = (t) => /^--(color|veil|scrim|panel|nav|shadow|elevation|fx)/.test(t);

test('el tema claro cubre todos los tokens temáticos del oscuro', () => {
    const missing = [...dark]
        .filter(isThemed)
        .filter((t) => !light.has(t) && !(t in INTENTIONALLY_SHARED));
    assert.deepEqual(
        missing,
        [],
        `sin versión clara: ${missing.join(', ')}. Añádelos a :root[data-theme='light'] ` +
        'o documéntalos en INTENTIONALLY_SHARED con el motivo.'
    );
});

test('el tema claro no inventa tokens que el oscuro no tenga', () => {
    const orphans = [...light].filter((t) => !dark.has(t));
    assert.deepEqual(orphans, [], `solo existen en claro: ${orphans.join(', ')}`);
});

test('las excepciones documentadas siguen siendo excepciones', () => {
    for (const [token, why] of Object.entries(INTENTIONALLY_SHARED)) {
        assert.ok(dark.has(token), `${token} ya no existe: quítalo de INTENTIONALLY_SHARED`);
        assert.ok(!light.has(token), `${token} ya tiene versión clara (${why}): quítalo de la lista`);
    }
});

test('el lima se queda lima en ambos temas', () => {
    // Si alguien lo "arregla" oscureciéndolo en claro, los botones dejan de ser
    // de marca. Lo que se oscurece es --color-accent-electric-text, no el relleno.
    assert.match(blockOf(':root {'), /--color-accent-electric:\s*#D2FF00/i);
    assert.match(blockOf(":root[data-theme='light']"), /--color-accent-electric:\s*#D2FF00/i);
});

test('el texto lima SÍ se oscurece en claro', () => {
    assert.match(blockOf(':root {'), /--color-accent-electric-text:\s*#D2FF00/i);
    const lightText = /--color-accent-electric-text:\s*(#[0-9a-f]{6})/i.exec(
        blockOf(":root[data-theme='light']")
    );
    assert.ok(lightText, 'falta --color-accent-electric-text en claro');
    assert.notEqual(
        lightText[1].toLowerCase(),
        '#d2ff00',
        'el lima como texto sobre claro da 1.16:1 — tiene que oscurecerse'
    );
});
