import { ui, defaultLang, type Lang } from './ui.ts';

// Object.hasOwn en vez de `in`: `in` recorre la cadena de prototipos, así que
// claves de Object.prototype ("constructor", "toString", "hasOwnProperty",
// "__proto__"...) se identificarían como idiomas válidos.
function isValidLang(value: string): value is Lang {
  return Object.hasOwn(ui, value);
}

export function getLangFromUrl(url?: URL): Lang {
  void url;
  return defaultLang;
}

export function useTranslations(lang: Lang = defaultLang) {
  const safeLang = isValidLang(lang) ? lang : defaultLang;
  return function t(key: string): string {
    return ui[safeLang][key as keyof (typeof ui)[Lang]]
      ?? ui[defaultLang][key as keyof (typeof ui)[typeof defaultLang]]
      ?? key;
  };
}

export function localizedPath(lang: Lang, path: string): string {
  void lang;
  return path.startsWith('/') ? path : `/${path}`;
}
