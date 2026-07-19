import { ui, defaultLang, type Lang } from './ui.ts';

// Object.hasOwn en vez de `in`: `in` recorre la cadena de prototipos, así que
// claves de Object.prototype ("constructor", "toString", "hasOwnProperty",
// "__proto__"...) se identificarían como idiomas válidos.
function isValidLang(value: string): value is Lang {
  return Object.hasOwn(ui, value);
}

export function getLangFromUrl(url: URL): Lang {
  const [, maybeLang] = url.pathname.split('/');
  if (isValidLang(maybeLang)) return maybeLang;
  return defaultLang;
}

export function useTranslations(lang: Lang) {
  // Defensa ante un `lang` inválido llegado por llamada directa (no solo vía
  // getLangFromUrl): cae a defaultLang en vez de propagar basura.
  const safeLang = isValidLang(lang) ? lang : defaultLang;
  return function t(key: string): string {
    // Cae al idioma por defecto, y en última instancia devuelve la propia clave.
    // Nunca undefined: un undefined renderizado pasa desapercibido en revisión.
    return ui[safeLang][key as keyof (typeof ui)[Lang]]
      ?? ui[defaultLang][key as keyof (typeof ui)[typeof defaultLang]]
      ?? key;
  };
}

export function localizedPath(lang: Lang, path: string): string {
  // Misma defensa: un `lang` inválido no debe producir URLs rotas como
  // `/constructor/casos`.
  const safeLang = isValidLang(lang) ? lang : defaultLang;
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (safeLang === defaultLang) return clean;
  return clean.startsWith(`/${safeLang}/`) || clean === `/${safeLang}` ? clean : `/${safeLang}${clean}`;
}
