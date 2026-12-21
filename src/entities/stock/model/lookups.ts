import { usePermission } from "@/entities/session";
import { LOOKUP_PAGE, type LookupOption } from "@/shared/lib/lookup";
import { assetQueries, warehouseQueries } from "./api";

export function useWarehouseOptions(): LookupOption[] | undefined {
  const can = usePermission("supply.view");
  const { data } = warehouseQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }, { enabled: can });
  return can
    ? (data?.results.map((w) => ({
        code: String(w.id),
        label: w.active ? w.name : `${w.name} (не используется)`,
      })) ?? [])
    : undefined;
}

/** Автомобили для рейсов. */
export function useVehicleOptions(): LookupOption[] | undefined {
  const can = usePermission("supply.view");
  const { data } = assetQueries.useList(
    { ...LOOKUP_PAGE, kind: "vehicle", ordering: "name" },
    { enabled: can },
  );
  return can
    ? (data?.results.map((a) => ({
        code: String(a.id),
        label: a.code ? `${a.name} (${a.code})` : a.name,
      })) ?? [])
    : undefined;
}
