export type Lang = "ru" | "ky";

export const LANG_KEY = "baitech-lang";

export function getLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === "ky" ? "ky" : "ru";
  } catch {
    return "ru";
  }
}

const listeners = new Set<(l: Lang) => void>();

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // без localStorage язык держится до перезагрузки
  }
  document.documentElement.lang = lang;
  listeners.forEach((f) => f(lang));
}

export function onLangChange(f: (l: Lang) => void) {
  listeners.add(f);
  return () => void listeners.delete(f);
}
