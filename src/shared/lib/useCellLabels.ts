import { useLayoutEffect, type RefObject } from "react";

/**
 * Для карточного вида таблиц на телефоне: каждой ячейке ставит data-label
 * с текстом заголовка её столбца (CSS выводит его как «подпись: значение»).
 */
export function useCellLabels(ref: RefObject<HTMLTableElement | null>) {
  useLayoutEffect(() => {
    const t = ref.current;
    if (!t) return;
    // Заголовок только для экранных дикторов (sr-only, «Действия») подписью не выводим.
    const heads = [...t.querySelectorAll("thead th")].map((th) =>
      th.querySelector(".sr-only") ? "" : (th.textContent?.trim() ?? ""),
    );
    t.querySelectorAll("tbody tr").forEach((tr) => {
      const cells = [...tr.children] as HTMLElement[];
      if (cells.length !== heads.length) return;
      cells.forEach((td, i) => {
        if (td.dataset.label !== heads[i]) td.dataset.label = heads[i];
      });
    });
  });
}
