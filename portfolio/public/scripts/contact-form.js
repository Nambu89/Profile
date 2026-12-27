// portfolio/public/scripts/contact-form.js
// Formulario de contacto sin dependencias: valida campos, compone un resumen
// estructurado para correo y ofrece fallback de copia directa. Cargado con
// defer bajo 'self' para respetar la CSP sin inline handlers.
(function () {
	'use strict';

	var form = document.getElementById('contact-form');
	if (!form) return;

	var statusBox = document.getElementById('contact-status');
	var errorBox = document.getElementById('contact-error');
	var mailtoAnchor = document.querySelector('[data-contact-mailto]');
	var copyBtn = document.querySelector('[data-contact-copy]');
	var copyFeedback = document.querySelector('[data-contact-copy-feedback]');

	var recipient = form.getAttribute('data-recipient') || 'fernandopradagorge@gmail.com';
	var lastBody = '';

	function buildMailto(fields) {
		var subject = 'Consulta IA: ' + fields.areaLabel + ' (' + fields.name + ')';
		var lines = [
			'Nombre: ' + fields.name,
			'Email: ' + fields.email,
			fields.company ? 'Empresa: ' + fields.company : null,
			'Área de consulta: ' + fields.areaLabel,
			'',
			'Contexto del proyecto:',
			fields.message,
		].filter(function (line) {
			return line !== null;
		});

		lastBody = subject + '\n\n' + lines.join('\n');
		return (
			'mailto:' +
			encodeURIComponent(recipient) +
			'?subject=' +
			encodeURIComponent(subject) +
			'&body=' +
			encodeURIComponent(lines.join('\n'))
		);
	}

	form.addEventListener('submit', function (event) {
		event.preventDefault();

		var nameInput = form.elements.namedItem('name');
		var emailInput = form.elements.namedItem('email');
		var companyInput = form.elements.namedItem('company');
		var areaInput = form.elements.namedItem('area');
		var messageInput = form.elements.namedItem('message');

		var name = nameInput && 'value' in nameInput ? nameInput.value.trim() : '';
		var email = emailInput && 'value' in emailInput ? emailInput.value.trim() : '';
		var company = companyInput && 'value' in companyInput ? companyInput.value.trim() : '';
		var message = messageInput && 'value' in messageInput ? messageInput.value.trim() : '';

		var areaLabel = '';
		if (areaInput && 'selectedOptions' in areaInput && areaInput.selectedOptions.length > 0) {
			areaLabel = areaInput.selectedOptions[0].textContent.trim();
		} else if (areaInput && 'value' in areaInput) {
			areaLabel = areaInput.value;
		}

		var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
		if (!name || !emailValid || !message) {
			if (errorBox) errorBox.hidden = false;
			if (statusBox) statusBox.hidden = true;
			return;
		}

		if (errorBox) errorBox.hidden = true;
		var href = buildMailto({ name: name, email: email, company: company, areaLabel: areaLabel, message: message });

		if (mailtoAnchor) {
			mailtoAnchor.setAttribute('href', href);
		}
		if (statusBox) {
			statusBox.hidden = false;
		}
		if (copyFeedback) {
			copyFeedback.hidden = true;
		}

		window.location.href = href;
	});

	if (copyBtn) {
		copyBtn.addEventListener('click', function () {
			if (!lastBody || !navigator.clipboard || !navigator.clipboard.writeText) return;
			navigator.clipboard.writeText(lastBody).then(function () {
				if (copyFeedback) copyFeedback.hidden = false;
			}).catch(function () {
				/* Si el navegador bloquea el portapapeles, el usuario sigue teniendo el mailto. */
			});
		});
	}
})();
