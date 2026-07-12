/**
 * useLocalized - returns a resolver that picks the es/en variant of a
 * LocalizedString based on the active i18n language ('es' is the default).
 */

import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { LocalizedString } from '../types';

export function useLocalized(): (value: LocalizedString) => string {
    const { i18n } = useTranslation();
    const language = i18n.language || 'es';
    return useCallback(
        (value: LocalizedString) => (language.startsWith('en') ? value.en : value.es),
        [language]
    );
}
