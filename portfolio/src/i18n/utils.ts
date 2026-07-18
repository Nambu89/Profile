import { ui, defaultLang, type Lang } from './ui.ts';

export function getLangFromUrl(url: URL): Lang {
  const [, maybeLang] = url.pathname.split('/');
  if (maybeLang in ui) return maybeLang as Lang;
  return defaultLang;
}

export function useTranslations(lang: Lang) {
  return function t(key: string): string {
    // Cae al idioma por defecto, y en última instancia devuelve la propia clave.
    // Nunca undefined: un undefined renderizado pasa desapercibido en revisión.
    return ui[lang][key as keyof (typeof ui)[Lang]]
      ?? ui[defaultLang][key as keyof (typeof ui)[typeof defaultLang]]
      ?? key;
  };
}

export function localizedPath(lang: Lang, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === defaultLang) return clean;
  return clean.startsWith(`/${lang}/`) || clean === `/${lang}` ? clean : `/${lang}${clean}`;
}
