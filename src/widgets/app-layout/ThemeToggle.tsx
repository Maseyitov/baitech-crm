import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { setTheme } from "@/shared/lib/theme";

const isDark = () => document.documentElement.dataset.theme === "dark";

/** Кнопка темы: светлая ⇄ тёмная (по умолчанию — как в системе). */
export function ThemeToggle() {
  const [dark, setDark] = useState(isDark);
  const label = dark ? "Включить светлую тему" : "Включить тёмную тему";
  const Icon = dark ? Moon : Sun;
  return (
    <button
      type="button"
      onClick={() => {
        setTheme(dark ? "light" : "dark");
        setDark(!dark);
      }}
      title={label}
      aria-label={label}
      className="grid size-9 flex-none cursor-pointer place-items-center rounded-full border border-line text-ink transition-colors hover:bg-surface2"
    >
      <Icon size={17} className="transition-transform duration-300 hover:rotate-12" />
    </button>
  );
}
