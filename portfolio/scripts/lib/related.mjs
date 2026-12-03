/**
 * Enlaces cruzados «relacionados», sin I/O: lo usan CaseLayout (otros casos con
 * tecnologías en común) y la página de episodio (casos cuyas tecnologías salen
 * en las noticias). Se prueba con `node --test scripts/lib/related.test.mjs`.
 */

const norm = (s) => String(s ?? '').toLowerCase().trim();

/**
 * Los `max` candidatos que más términos comparten con `terms`, sin empate a cero.
 * A igual puntuación, se respeta el orden de entrada (el `order` de los casos).
 * @template {{ id: string, terms: string[] }} T
 * @param {string[]} terms
 * @param {T[]} candidates
 * @param {{ max?: number, exclude?: string }} [options]
 * @returns {T[]}
 */
export function rankByTerms(terms, candidates, { max = 3, exclude } = {}) {
	const wanted = new Set(terms.map(norm).filter(Boolean));
	return candidates
		.filter((c) => c.id !== exclude)
		.map((c, index) => ({ c, index, score: new Set(c.terms.map(norm).filter((t) => wanted.has(t))).size }))
		.filter((r) => r.score > 0)
		.sort((a, b) => b.score - a.score || a.index - b.index)
		.slice(0, max)
		.map((r) => r.c);
}

/**
 * Los `max` candidatos con más términos que aparecen en `text` (título y
 * titulares de un episodio, por ejemplo). Solo términos de 3 o más letras.
 * @template {{ id: string, terms: string[] }} T
 * @param {string} text
 * @param {T[]} candidates
 * @param {{ max?: number }} [options]
 * @returns {T[]}
 */
export function rankByText(text, candidates, { max = 3 } = {}) {
	const haystack = norm(text);
	return candidates
		.map((c, index) => ({
			c,
			index,
			score: new Set(c.terms.map(norm).filter((t) => t.length >= 3 && haystack.includes(t))).size,
		}))
		.filter((r) => r.score > 0)
		.sort((a, b) => b.score - a.score || a.index - b.index)
		.slice(0, max)
		.map((r) => r.c);
}
