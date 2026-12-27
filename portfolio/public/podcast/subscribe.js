// portfolio/public/podcast/subscribe.js
// Botón «Copiar dirección» de PodcastSubscribe.astro. Va en un archivo aparte y no
// inline para no añadir otro hash a la CSP de public/_headers ('self' ya lo permite).
// Sin portapapeles no se muestra el botón: la dirección sigue a la vista. Si la
// copia falla, se selecciona la dirección para copiarla a mano.
for (const button of document.querySelectorAll('.subscribe__button[data-copy]')) {
	if (!navigator.clipboard) continue;
	const box = button.closest('.subscribe__copy');
	const url = box?.querySelector('.subscribe__url');
	const status = box?.querySelector('.subscribe__status');
	let timer;
	button.hidden = false;
	button.addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(button.dataset.copy ?? '');
			if (!status) return;
			status.textContent = status.dataset.copied ?? '';
			clearTimeout(timer);
			timer = setTimeout(() => (status.textContent = ''), 4000);
		} catch {
			if (url) window.getSelection()?.selectAllChildren(url);
		}
	});
}
