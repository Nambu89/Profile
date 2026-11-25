/**
 * Las URLs que llegan de terceros (Sessionize, el RSS de WordPress) acaban en
 * un href de la web. Solo dejamos pasar http(s): un `javascript:` o `data:`
 * metido en el campo website de un evento se ejecutaría al hacer clic, y la
 * CSP con 'unsafe-inline' no lo frena. Devuelve '' si la URL no vale.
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
