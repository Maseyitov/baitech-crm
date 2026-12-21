import { lookupLabel } from "@/shared/lib/lookup";
import { useVehicleOptions, useWarehouseOptions } from "../model/lookups";

export function WarehouseName({ id }: { id: number | null | undefined }) {
  const options = useWarehouseOptions();
  if (!id) return <span className="text-muted">—</span>;
  return <>{options ? lookupLabel(options, id) : `Склад №${id}`}</>;
}

export function VehicleName({ id }: { id: number | null | undefined }) {
  const options = useVehicleOptions();
  if (!id) return <span className="text-muted">—</span>;
  return <>{options ? lookupLabel(options, id) : `Транспорт №${id}`}</>;
}
