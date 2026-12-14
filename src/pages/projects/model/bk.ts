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
