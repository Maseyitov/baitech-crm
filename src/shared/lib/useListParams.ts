import { useSearchParams } from "react-router";

export const DEFAULT_PAGE_SIZE = 50;

/**
 * Параметры списка (страница, поиск, сортировка, фильтры) живут в адресной строке:
 * ссылкой можно поделиться, а «Назад» возвращает к тем же фильтрам.
 */
export function useListParams<F extends string = never>(filters: readonly F[] = []) {
  const [sp, setSp] = useSearchParams();
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const search = sp.get("search") ?? "";
  const ordering = sp.get("ordering") ?? "";
  const values = Object.fromEntries(filters.map((f) => [f, sp.get(f) ?? ""])) as Record<F, string>;

  const set = (
    patch: Partial<Record<"page" | "search" | "ordering" | F, string | number | null>>,
  ) =>
    setSp(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v === null || v === undefined || v === "") next.delete(k);
          else next.set(k, String(v));
        }
        // Любое изменение фильтра возвращает на первую страницу.
        if (!("page" in patch)) next.delete("page");
        return next;
      },
      { replace: true },
    );

  const query = {
    page,
    page_size: DEFAULT_PAGE_SIZE,
    ...(search && { search }),
    ...(ordering && { ordering }),
    ...Object.fromEntries(Object.entries(values).filter(([, v]) => v !== "")),
  };

  return { page, search, ordering, values, set, query };
}
