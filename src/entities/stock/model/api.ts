import { useQuery } from "@tanstack/react-query";
import { api, crudApi } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";
import type { Asset, StockBalance, StockMove, Trip, Warehouse } from "./types";

type Input<T> = Partial<Omit<T, "id" | "created_by" | "created_at">>;

export const warehouseQueries = crudQueries(
  "warehouses",
  crudApi<Warehouse, Input<Warehouse>>("/warehouses/"),
);
export const stockMoveQueries = crudQueries(
  "stock-moves",
  crudApi<StockMove, Input<StockMove>>("/stock-moves/"),
);
export const assetQueries = crudQueries("assets", crudApi<Asset, Input<Asset>>("/assets/"));
export const tripQueries = crudQueries("trips", crudApi<Trip, Input<Trip>>("/trips/"));

export interface BalanceQuery {
  wh?: number;
  project?: number;
}

type Ref = { id: number; name?: string; sku?: string; unit?: string } | number | null;
type RawBalance = Omit<StockBalance, "product" | "warehouse"> & {
  product: Ref;
  warehouse: Ref;
  product_name?: string;
  warehouse_name?: string;
  sku?: string;
  unit?: string;
};

/**
 * Сервер может отдать остатки массивом или страницей ({results}), а товар и склад —
 * объектом или id. Приводим к одному виду, чтобы страница не падала.
 */
const toBalance = (r: RawBalance): StockBalance => {
  const p = typeof r.product === "object" && r.product ? r.product : { id: Number(r.product) };
  const w =
    typeof r.warehouse === "object" && r.warehouse ? r.warehouse : { id: Number(r.warehouse) };
  return {
    ...r,
    product: {
      id: p.id,
      name: p.name ?? r.product_name ?? `Товар №${p.id}`,
      sku: p.sku ?? r.sku ?? "",
      unit: p.unit ?? r.unit ?? "",
    },
    warehouse: { id: w.id, name: w.name ?? r.warehouse_name ?? `Склад №${w.id}` },
  };
};

/** Остатки считаются сервером из движений; после нового движения обновляются. */
export const useStockBalance = (params: BalanceQuery) =>
  useQuery({
    queryKey: ["stock-moves", "balance", params],
    queryFn: () =>
      api
        .get<RawBalance[] | { results: RawBalance[] }>("/stock/balance/", {
          params: { page_size: 1000, ...params },
        })
        .then((r) => (Array.isArray(r.data) ? r.data : (r.data?.results ?? [])).map(toBalance)),
  });
