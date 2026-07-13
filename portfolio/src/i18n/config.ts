import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { en } from './locales/en';
import { es } from './locales/es';

i18n
  .use(LanguageDetector) // Detecta el idioma: ?lang= → localStorage → navegador
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      es: { translation: es }
    },
    fallbackLng: 'es', // Español por defecto
    // Sin esto, un ?lang= arbitrario acaba en i18n.language y rompe Intl.DateTimeFormat
    supportedLngs: ['es', 'en'],
    interpolation: {
      escapeValue: false // React ya escapa por defecto
    },
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      lookupLocalStorage: 'language',
      caches: ['localStorage'],
      // Normaliza códigos regionales (es-ES → es) para que coincidan con los resources
      convertDetectedLanguage: (lng) => lng.split('-')[0]
    }
  });

export default i18n;
