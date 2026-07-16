import React from 'react';
import { useTranslation } from 'react-i18next';
import './LanguageSelector.css';

export const LanguageSelector: React.FC = () => {
    const { t, i18n } = useTranslation();

    const toggleLanguage = () => {
        const newLang = i18n.language === 'es' ? 'en' : 'es';
        i18n.changeLanguage(newLang); // el detector cachea en localStorage('language')
    };

    return (
        <button
            className="language-selector"
            onClick={toggleLanguage}
            /* WCAG 2.5.3 (Label in Name): the accessible name must contain the
               visible text. A bare "Toggle language" hid the "ES"/"EN" the user
               reads, so voice control could not target this button by name. */
            aria-label={`${i18n.language === 'es' ? 'ES' : 'EN'} — ${t('a11y.toggleLanguage')}`}
        >
            <span className="language-selector__current">
                {i18n.language === 'es' ? 'ES' : 'EN'}
            </span>
            <svg
                className="language-selector__icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
            >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
        </button>
    );
};
