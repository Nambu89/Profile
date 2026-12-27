// portfolio/public/scripts/nav-megamenu.js
// Control accesible del megamenú global con retardo generoso en hover (450ms)
// y fijado explícito al hacer clic para evitar cierres bruscos antes de pulsar.
(function () {
	'use strict';

	var CLOSE_DELAY_MS = 450;
	var root = document.querySelector('[data-mega-root]');
	var toggle = document.querySelector('[data-mega-toggle]');
	var panel = document.querySelector('[data-mega-panel]');
	var backdrop = document.querySelector('[data-mega-backdrop]');

	if (!root || !toggle || !panel) return;

	var desktopHoverMq = window.matchMedia
		? window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1025px)')
		: null;

	var isOpen = false;
	var isPinned = false;
	var closeTimer = null;

	function isDesktopHover() {
		return Boolean(desktopHoverMq && desktopHoverMq.matches);
	}

	function clearCloseTimer() {
		if (closeTimer !== null) {
			window.clearTimeout(closeTimer);
			closeTimer = null;
		}
	}

	function syncClasses() {
		root.classList.toggle('is-open', isOpen);
		root.classList.toggle('is-pinned', isOpen && isPinned);
		toggle.setAttribute('aria-expanded', String(isOpen));
	}

	function openMenu(pin) {
		clearCloseTimer();
		isOpen = true;
		if (pin) isPinned = true;
		syncClasses();
	}

	function closeMenu() {
		clearCloseTimer();
		isOpen = false;
		isPinned = false;
		syncClasses();
	}

	function scheduleClose() {
		if (isPinned || !isDesktopHover()) return;
		clearCloseTimer();
		closeTimer = window.setTimeout(function () {
			closeTimer = null;
			if (!isPinned && !toggle.matches(':hover') && !panel.matches(':hover')) {
				closeMenu();
			}
		}, CLOSE_DELAY_MS);
	}

	toggle.addEventListener('pointerenter', function (e) {
		if (e.pointerType === 'touch' || !isDesktopHover()) return;
		openMenu(false);
	});

	toggle.addEventListener('pointerleave', function (e) {
		if (e.pointerType === 'touch' || !isDesktopHover()) return;
		scheduleClose();
	});

	panel.addEventListener('pointerenter', function (e) {
		if (e.pointerType === 'touch' || !isDesktopHover()) return;
		clearCloseTimer();
	});

	panel.addEventListener('pointerleave', function (e) {
		if (e.pointerType === 'touch' || !isDesktopHover()) return;
		scheduleClose();
	});

	toggle.addEventListener('click', function (e) {
		e.preventDefault();
		e.stopPropagation();
		if (isDesktopHover()) {
			if (!isOpen) {
				openMenu(true);
			} else if (!isPinned) {
				openMenu(true);
			} else {
				closeMenu();
			}
			return;
		}
		if (isOpen) {
			closeMenu();
		} else {
			openMenu(true);
		}
	});

	if (backdrop) {
		backdrop.addEventListener('click', function () {
			closeMenu();
		});
	}

	panel.addEventListener('click', function (e) {
		var link = e.target instanceof Element ? e.target.closest('a[href]') : null;
		if (!link) return;
		closeMenu();
	});

	document.addEventListener('click', function (e) {
		if (!isOpen) return;
		if (e.target instanceof Node && !root.contains(e.target)) {
			closeMenu();
		}
	});

	document.addEventListener('keydown', function (e) {
		if (e.key !== 'Escape' || !isOpen) return;
		closeMenu();
		toggle.focus();
	});

	root.addEventListener('focusout', function () {
		if (!isOpen || isPinned) return;
		window.requestAnimationFrame(function () {
			if (!isOpen || isPinned) return;
			if (!root.contains(document.activeElement) && !toggle.matches(':hover') && !panel.matches(':hover')) {
				closeMenu();
			}
		});
	});

	if (desktopHoverMq && desktopHoverMq.addEventListener) {
		desktopHoverMq.addEventListener('change', function () {
			isPinned = false;
			if (!isOpen) syncClasses();
		});
	}
})();
