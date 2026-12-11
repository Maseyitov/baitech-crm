import { usePermission } from "@/entities/session";
import { LOOKUP_PAGE, type LookupOption } from "@/shared/lib/lookup";
import { supplyRequestQueries } from "./api";

/** Заявки для закупок и поставок: «№31 — Кабель UTP cat.6». */
export function useRequestOptions(): LookupOption[] | undefined {
  const can = usePermission("supply.view");
  const { data } = supplyRequestQueries.useList(
    { ...LOOKUP_PAGE, ordering: "-created_at" },
    { enabled: can },
  );
  return can
    ? (data?.results.map((r) => ({
        code: String(r.id),
        label: `№${r.id} — ${r.title}${r.cancelled ? " (отменена)" : ""}`,
      })) ?? [])
    : undefined;
}
