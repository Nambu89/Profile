import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks';
import './ThemeToggle.css';

const SunIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
);

const MoonIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
);

export const ThemeToggle: React.FC = () => {
    const { t } = useTranslation();
    const { theme, toggle } = useTheme();
    const isLight = theme === 'light';

    return (
        <button
            className="theme-toggle"
            onClick={toggle}
            /* aria-pressed, not a label that flips: a toggle button announces its
               state, and screen readers read "pressed" without the label lying
               about what the next click does. */
            aria-pressed={isLight}
            aria-label={t('a11y.toggleTheme')}
            title={t('a11y.toggleTheme')}
        >
            {isLight ? <MoonIcon /> : <SunIcon />}
        </button>
    );
};
