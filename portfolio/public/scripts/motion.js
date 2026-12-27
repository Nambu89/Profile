// portfolio/public/scripts/motion.js
//
// Los dos únicos efectos del rediseño que necesitan JS. Va como archivo
// estático y no como <script> de Astro porque Astro inlinea los scripts
// pequeños y la CSP (public/_headers) solo admite inline con hash: así basta con
// el 'self' que ya tiene script-src. Se carga con defer desde Base.astro.
(function () {
	'use strict';

	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// 1. Foco de luz que sigue al cursor en las tarjetas de casos y en las que
	//    llevan .fx-card (perfil, podcast). Solo con ratón: en táctil no hay
	//    hover. Un listener delegado y como mucho una escritura por fotograma.
	var LIT = '.case-card, .fx-card';
	if (window.matchMedia('(pointer: fine)').matches && document.querySelector(LIT)) {
		var frame = 0;
		document.addEventListener('pointermove', function (e) {
			var card = e.target instanceof Element ? e.target.closest(LIT) : null;
			if (!card || frame) return;
			frame = requestAnimationFrame(function () {
				frame = 0;
				var r = card.getBoundingClientRect();
				card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
				card.style.setProperty('--my', (e.clientY - r.top) + 'px');
			});
		}, { passive: true });
	}

	// 2. Contadores de "En cifras". El valor final ya está en el HTML: esto
	//    solo lo anima desde 0 la primera vez que se ve. Respeta el separador
	//    de miles y lo que vaya delante o detrás ("+1.600", "~200", "14,000").
	var nodes = document.querySelectorAll('[data-count]');
	if (reduce || !('IntersectionObserver' in window) || !nodes.length) return;

	function animate(el) {
		var original = (el.textContent || '').trim();
		var match = original.match(/^(\D*)([\d.,]+)(\D*)$/);
		if (!match) return;
		var prefix = match[1], digits = match[2], suffix = match[3];
		var sepMatch = digits.match(/[.,]/);
		var sep = sepMatch ? sepMatch[0] : '';
		var end = Number(digits.replace(/[.,]/g, ''));
		if (!isFinite(end) || end === 0) return;
		var start = performance.now();
		var duration = 1400;
		function format(n) {
			return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
		}
		function tick(now) {
			var p = Math.min(1, (now - start) / duration);
			var value = Math.round(end * (1 - Math.pow(1 - p, 4)));
			el.textContent = p < 1 ? prefix + format(value) + suffix : original;
			if (p < 1) requestAnimationFrame(tick);
		}
		requestAnimationFrame(tick);
	}

	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (entry) {
			if (!entry.isIntersecting) return;
			io.unobserve(entry.target);
			animate(entry.target);
		});
	}, { threshold: 0.6 });

	nodes.forEach(function (el) { io.observe(el); });
})();
