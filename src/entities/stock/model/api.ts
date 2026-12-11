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

/** Остатки считаются сервером из движений; после нового движения обновляются. */
export const useStockBalance = (params: BalanceQuery) =>
  useQuery({
    queryKey: ["stock-moves", "balance", params],
    queryFn: () => api.get<StockBalance[]>("/stock/balance/", { params }).then((r) => r.data),
  });
