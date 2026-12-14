/** Тема оформления: авто (как в системе) → светлая → тёмная. Выбор хранится в браузере, как у бэкенда. */
export type ThemeMode = "auto" | "light" | "dark";

export const THEME_KEY = "baitech-theme";
export const THEME_ORDER: ThemeMode[] = ["auto", "light", "dark"];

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
}

/** Следит за сменой темы системы, пока выбран режим «авто». */
export function watchSystemTheme() {
  const m = media();
  const onChange = () => getTheme() === "auto" && applyTheme("auto");
  m?.addEventListener("change", onChange);
  return () => m?.removeEventListener("change", onChange);
}
