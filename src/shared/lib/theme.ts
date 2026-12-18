/** Тема оформления: по умолчанию как в системе, кнопка переключает светлую и тёмную. Выбор хранится в браузере. */
export type ThemeMode = "auto" | "light" | "dark";

export const THEME_KEY = "baitech-theme";

const media = () => window.matchMedia?.("(prefers-color-scheme: dark)");

export function getTheme(): ThemeMode {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "auto";
  } catch {
    return "auto";
  }
}

/** Ставит data-theme на <html>: в режиме «авто» берёт тему системы. */
export function applyTheme(mode: ThemeMode = getTheme()) {
  const dark = mode === "dark" || (mode === "auto" && !!media()?.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function setTheme(mode: ThemeMode) {
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    /* хранилище недоступно: тема действует до перезагрузки */
  }
  applyTheme(mode);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: mode }));
}

const THEME_EVENT = "baitech-theme-change";

/** Подписка на смену темы: переключатель в шапке и в профиле показывают одно и то же. */
export function onThemeChange(f: (mode: ThemeMode) => void) {
  const h = (e: Event) => f((e as CustomEvent<ThemeMode>).detail);
  window.addEventListener(THEME_EVENT, h);
  return () => window.removeEventListener(THEME_EVENT, h);
}

/** Следит за сменой темы системы, пока выбран режим «авто». */
export function watchSystemTheme() {
  const m = media();
  const onChange = () => getTheme() === "auto" && applyTheme("auto");
  m?.addEventListener("change", onChange);
  return () => m?.removeEventListener("change", onChange);
}
