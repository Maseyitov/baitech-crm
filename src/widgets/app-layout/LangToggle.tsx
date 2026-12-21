import { useEffect, useState } from "react";
import { getLang, onLangChange, setLang, type Lang } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";

const LANGS: { code: Lang; label: string; title: string }[] = [
  { code: "ru", label: "RU", title: "Русский" },
  { code: "ky", label: "KY", title: "Кыргызча" },
];

/** Переключатель языка RU / KY, как у бэкенда. */
export function LangToggle() {
  const [lang, set] = useState<Lang>(getLang);
  useEffect(() => onLangChange(set), []);
  return (
    <div
      role="group"
      aria-label="Язык"
      translate="no"
      className="relative flex h-9 flex-none items-center rounded-full border border-line bg-surface2 p-0.5 text-[12px] font-bold"
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-0.5 bottom-0.5 left-0.5 w-[34px] rounded-full bg-navy shadow-sm transition-transform duration-300 ease-out dark:bg-accent-line",
          lang === "ky" && "translate-x-[34px]",
        )}
      />
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          title={l.title}
          aria-pressed={lang === l.code}
          onClick={() => {
            set(l.code);
            setLang(l.code);
          }}
          className={cn(
            "relative z-[1] h-full w-[34px] cursor-pointer rounded-full transition-colors",
            lang === l.code ? "text-white" : "text-muted hover:text-ink",
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
