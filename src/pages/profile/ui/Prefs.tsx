import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { getLang, onLangChange, setLang, type Lang } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { getTheme, onThemeChange, setTheme, type ThemeMode } from "@/shared/lib/theme";

function Pills<K extends string>({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: { key: K; text: string; icon?: React.ReactNode }[];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm text-muted">{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex rounded-full border border-line bg-surface2 p-0.5"
      >
        {items.map((it) => (
          <button
            key={it.key}
            type="button"
            role="radio"
            aria-checked={value === it.key}
            onClick={() => onChange(it.key)}
            className={cn(
              "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors",
              value === it.key ? "bg-navy text-white shadow-sm" : "text-muted hover:text-ink",
            )}
          >
            {it.icon}
            <span className={cn(it.icon && "max-sm:hidden")}>{it.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** «Язык и тема»: те же настройки, что в шапке, — на телефоне там для них мало места. */
export function Prefs() {
  const [lang, setL] = useState<Lang>(getLang);
  const [theme, setT] = useState<ThemeMode>(getTheme);
  useEffect(() => onLangChange(setL), []);
  useEffect(() => onThemeChange(setT), []);
  return (
    <div className="space-y-3">
      <div translate="no">
        <Pills
          label="Язык"
          value={lang}
          onChange={(l) => setLang(l)}
          items={[
            { key: "ru", text: "Русский" },
            { key: "ky", text: "Кыргызча" },
          ]}
        />
      </div>
      <Pills
        label="Тема"
        value={theme}
        onChange={(t) => setTheme(t)}
        items={[
          { key: "light", text: "Светлая", icon: <Sun size={14} /> },
          { key: "dark", text: "Тёмная", icon: <Moon size={14} /> },
          { key: "auto", text: "Авто", icon: <Monitor size={14} /> },
        ]}
      />
    </div>
  );
}
