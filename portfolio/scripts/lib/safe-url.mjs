/**
 * Las URLs que llegan de terceros (Sessionize, el RSS de WordPress) acaban en
 * un href de la web. Solo dejamos pasar http(s): un `javascript:` o `data:`
 * metido en el campo website de un evento se ejecutaría al hacer clic. La CSP
 * sin 'unsafe-inline' ya lo frena, pero esta es la primera barrera. Devuelve ''
 * si la URL no vale.
 */
export function safeHttpUrl(value) {
	const raw = String(value ?? '').trim();
	if (!raw) return '';
	try {
		const { protocol } = new URL(raw);
		return protocol === 'https:' || protocol === 'http:' ? raw : '';
	} catch {
		return '';
	}
}
