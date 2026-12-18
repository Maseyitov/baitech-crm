import { useEffect } from "react";
/** Маленькое серое поле в строке (как «Основание исключения», «Система» на бэкенде). */
export const bkInput = "bk-native h-[26px] min-h-0 rounded-full px-2.5 py-0 text-[13px]";

/** Кнопка в строке (у бэкенда .btn.small — 32px). */
export const bkBtn = "min-h-8 px-2.5 text-[13px] font-semibold";

/** Прокрутить к форме и поставить курсор в первое поле. */
export function goTo(target: string) {
  const el = document.getElementById(target);
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
  el?.querySelector<HTMLElement>("input, textarea, select")?.focus({ preventScroll: true });
}

/**
 * Переход с «Объект → Далее» (/projects/5/finance#expense-new): ждём, пока вкладка
 * загрузит данные и нарисует форму, затем прокручиваем к ней и ставим курсор.
 */
export function useFormFromHash(hash: string, key: string) {
  useEffect(() => {
    const target = decodeURIComponent(hash.replace(/^#/, ""));
    if (!target) return;
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (document.getElementById(target)) {
        window.clearInterval(timer);
        goTo(target);
      } else if (tries > 40) window.clearInterval(timer);
    }, 150);
    return () => window.clearInterval(timer);
  }, [hash, key]);
}
