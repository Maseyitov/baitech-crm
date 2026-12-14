import { useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { getTheme, setTheme, THEME_ORDER, type ThemeMode } from "@/shared/lib/theme";

const LABEL: Record<ThemeMode, string> = {
  auto: "Тема: авто",
  light: "Тема: светлая",
  dark: "Тема: тёмная",
};
const ICON = { auto: Monitor, light: Sun, dark: Moon };

/** Кнопка темы: авто → светлая → тёмная. */
export function ThemeToggle() {
  const [mode, setMode] = useState(getTheme);
  const Icon = ICON[mode];
  const next = () => {
    const m = THEME_ORDER[(THEME_ORDER.indexOf(mode) + 1) % THEME_ORDER.length];
    setTheme(m);
    setMode(m);
  };
  return (
    <button
      type="button"
      onClick={next}
      title={LABEL[mode]}
      aria-label={LABEL[mode]}
      className="grid size-9 flex-none cursor-pointer place-items-center rounded-full border border-line text-ink transition-colors hover:bg-surface2"
    >
      <Icon size={17} />
    </button>
  );
}
