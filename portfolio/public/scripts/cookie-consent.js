// portfolio/public/scripts/cookie-consent.js
// Gestión de preferencias de cookies y actualización de Google Consent Mode v2.
// Archivo estático bajo 'self' para cumplir la CSP sin manejadores inline.
(function () {
	'use strict';

	var STORAGE_KEY = 'cookie_consent_v1';
	var MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

	var banner = document.getElementById('cookie-banner');
	if (!banner) return;

	var acceptBtn = document.getElementById('cookie-accept');
	var rejectBtn = document.getElementById('cookie-reject');
	var configureBtn = document.getElementById('cookie-configure');
	var saveBtn = document.getElementById('cookie-save');
	var prefsPanel = document.getElementById('cookie-prefs-panel');
	var analyticsToggle = document.getElementById('cookie-analytics-toggle');

	function readConsent() {
		try {
			var raw = localStorage.getItem(STORAGE_KEY);
			if (!raw) return null;
			var parsed = JSON.parse(raw);
			if (
				!parsed ||
				parsed.v !== 1 ||
				typeof parsed.analytics !== 'boolean' ||
				typeof parsed.ts !== 'number'
			) {
				return null;
			}
			if (Date.now() - parsed.ts >= MAX_AGE_MS) {
				return null;
			}
			return parsed;
		} catch (e) {
			return null;
		}
	}

	function writeConsent(analytics) {
		var record = { v: 1, analytics: Boolean(analytics), ts: Date.now() };
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
		} catch (e) {
			/* Modo privado de Safari: la elección se aplica solo en esta página. */
		}
		return record;
	}

	function clearAnalyticsCookies() {
		var rawCookies = document.cookie ? document.cookie.split(';') : [];
		var host = window.location.hostname;
		var domainParts = host.split('.');
		var domains = ['', host, '.' + host];
		if (domainParts.length > 2) {
			var root = domainParts.slice(-2).join('.');
			domains.push(root, '.' + root);
		}
		var expires = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';

		for (var i = 0; i < rawCookies.length; i++) {
			var name = rawCookies[i].split('=')[0].trim();
			if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid' || name.indexOf('_gat') === 0) {
				for (var j = 0; j < domains.length; j++) {
					var domainAttr = domains[j] ? '; domain=' + domains[j] : '';
					document.cookie = name + '=; ' + expires + domainAttr;
				}
			}
		}
	}

	function applyConsent(analytics) {
		var state = analytics ? 'granted' : 'denied';
		if (typeof window.gtag === 'function') {
			window.gtag('consent', 'update', {
				analytics_storage: state,
			});
		}
		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push({
			event: 'consent_updated',
			analytics_storage: state,
		});
		if (!analytics) {
			clearAnalyticsCookies();
		}
	}

	function setPrefsOpen(open) {
		if (!prefsPanel || !configureBtn || !saveBtn) return;
		prefsPanel.hidden = !open;
		saveBtn.hidden = !open;
		configureBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
	}

	function showBanner(openPrefs) {
		var current = readConsent();
		if (analyticsToggle) {
			analyticsToggle.checked = Boolean(current && current.analytics);
		}
		setPrefsOpen(Boolean(openPrefs));
		banner.hidden = false;
	}

	function hideBanner() {
		setPrefsOpen(false);
		banner.hidden = true;
	}

	function saveAndApply(analytics) {
		writeConsent(analytics);
		applyConsent(analytics);
		hideBanner();
	}

	if (acceptBtn) {
		acceptBtn.addEventListener('click', function () {
			saveAndApply(true);
		});
	}

	if (rejectBtn) {
		rejectBtn.addEventListener('click', function () {
			saveAndApply(false);
		});
	}

	if (configureBtn) {
		configureBtn.addEventListener('click', function () {
			setPrefsOpen(prefsPanel ? prefsPanel.hidden : false);
		});
	}

	if (saveBtn) {
		saveBtn.addEventListener('click', function () {
			saveAndApply(Boolean(analyticsToggle && analyticsToggle.checked));
		});
	}

	document.addEventListener('click', function (e) {
		var trigger = e.target instanceof Element ? e.target.closest('[data-open-cookie-settings]') : null;
		if (!trigger) return;
		e.preventDefault();
		showBanner(true);
		if (analyticsToggle) analyticsToggle.focus();
	});

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !banner.hidden) {
			if (prefsPanel && !prefsPanel.hidden) {
				setPrefsOpen(false);
				if (configureBtn) configureBtn.focus();
			} else if (readConsent()) {
				hideBanner();
			}
		}
	});

	window.openCookiePreferences = function () {
		showBanner(true);
	};

	if (!readConsent()) {
		showBanner(false);
	}
})();
