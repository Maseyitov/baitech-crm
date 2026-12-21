import { useState } from "react";
import { DEFAULT_PAGE_SIZE } from "./useListParams";

type Patch = Record<string, string | number | null | undefined>;

/**
 * То же, что useListParams, но в состоянии компонента, а не в адресе.
 * Для вложенных списков (строки акта, выплаты), чтобы не спорить с адресом страницы.
 */
export function useLocalListParams() {
  const [state, setState] = useState<Record<string, string>>({});
  const page = Math.max(1, Number(state.page) || 1);
  const search = state.search ?? "";
  const ordering = state.ordering ?? "";

  const set = (patch: Patch) =>
    setState((prev) => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === undefined || v === "") delete next[k];
        else next[k] = String(v);
      }
      if (!("page" in patch)) delete next.page;
      return next;
    });

  const values = state;
  const query = {
    ...Object.fromEntries(Object.entries(state).filter(([k]) => k !== "page")),
    page,
    page_size: DEFAULT_PAGE_SIZE,
  };

  return { page, search, ordering, values, set, query };
}
