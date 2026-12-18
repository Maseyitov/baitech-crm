import { useMemo, useState } from "react";
import { deliveryQueries, purchaseQueries, supplyRequestQueries } from "@/entities/supply";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { buildRows, inQuick, type Quick, type ReqRow, type StatusKey } from "./lib";

/** Все заявки, закупки и поставки разом: из них считаются «заказано / отгружено / принято». */
export function useSupplyData() {
  const req = supplyRequestQueries.useList({ ...LOOKUP_PAGE, ordering: "-created_at" });
  const pur = purchaseQueries.useList({ ...LOOKUP_PAGE, ordering: "-ordered_at" });
  const del = deliveryQueries.useList({ ...LOOKUP_PAGE, ordering: "-shipped_at" });
  const purchases = useMemo(() => pur.data?.results ?? [], [pur.data]);
  const deliveries = useMemo(() => del.data?.results ?? [], [del.data]);
  const rows = useMemo(
    () => buildRows(req.data?.results ?? [], purchases, deliveries),
    [req.data, purchases, deliveries],
  );
  return {
    rows,
    purchases,
    deliveries,
    loading: req.isLoading || pur.isLoading || del.isLoading,
    error: req.error ?? pur.error ?? del.error,
  };
}

export interface FilterState {
  q: string;
  project: string;
  status: "" | StatusKey;
}
const EMPTY: FilterState = { q: "", project: "", status: "" };

/** Фильтры как у бэкенда: поля применяются кнопкой «Показать», быстрые фильтры — сразу. */
export function useSupplyFilters() {
  const [draft, setDraft] = useState<FilterState>(EMPTY);
  const [applied, setApplied] = useState<FilterState>(EMPTY);
  const [quick, setQuick] = useState<Quick>("");
  const match = (row: ReqRow, text: string[]) => {
    const q = applied.q.trim().toLowerCase();
    return (
      (!applied.project || String(row.r.project) === applied.project) &&
      (!applied.status || row.status === applied.status) &&
      (!q || text.some((t) => t.toLowerCase().includes(q)))
    );
  };
  return {
    draft,
    setDraft,
    apply: () => setApplied(draft),
    quick,
    setQuick,
    /** Строка проходит поля фильтра (без быстрого). */
    match,
    passes: (row: ReqRow, text: string[]) => match(row, text) && inQuick(row, quick),
  };
}

export type SupplyFilters = ReturnType<typeof useSupplyFilters>;
