import { useMemo } from "react";
import { Link } from "react-router";
import { usePermission } from "@/entities/session";
import { useStockBalance, useWarehouseOptions, type StockBalance } from "@/entities/stock";
import { getErrorMessage } from "@/shared/api";
import { useListParams } from "@/shared/lib/useListParams";
import { compareQty, formatQty } from "@/shared/lib/qty";
import {
  Alert,
  Badge,
  DataTable,
  Empty,
  Input,
  SearchInput,
  Select,
  Toolbar,
  type Column,
} from "@/shared/ui";

const rowKey = (r: StockBalance) => `${r.product.id}-${r.warehouse.id}`;

/**
 * Остатки по каждому товару на каждом складе. Сервер отдаёт весь список сразу
 * (без страниц), поэтому поиск по товару — на месте.
 */
export function StockBalanceTab() {
  const list = useListParams(["wh", "project"]);
  const warehouses = useWarehouseOptions();
  const canCatalog = usePermission("products.view");
  const { data, isFetching, isError, error } = useStockBalance({
    ...(list.values.wh && { wh: Number(list.values.wh) }),
    ...(list.values.project && { project: Number(list.values.project) }),
  });

  const rows = useMemo(() => {
    const q = list.search.trim().toLowerCase();
    const found = q
      ? data?.filter((r) => `${r.product.name} ${r.product.sku}`.toLowerCase().includes(q))
      : data;
    return found
      ?.slice()
      .sort(
        (a, b) =>
          a.product.name.localeCompare(b.product.name, "ru") ||
          a.warehouse.name.localeCompare(b.warehouse.name, "ru"),
      );
  }, [data, list.search]);

  const qty = (key: "physical" | "reserved") => (r: StockBalance) => formatQty(r[key]);
  const columns: Column<StockBalance>[] = [
    {
      key: "product",
      header: "Товар",
      cell: (r) => (
        <div className="min-w-0">
          {canCatalog ? (
            <Link
              to={`/catalog/${r.product.id}`}
              className="font-medium text-navy hover:text-green"
            >
              {r.product.name}
            </Link>
          ) : (
            <span className="font-medium">{r.product.name}</span>
          )}
          {r.product.sku && <div className="text-[12.5px] text-muted">{r.product.sku}</div>}
        </div>
      ),
    },
    { key: "warehouse", header: "Склад", cell: (r) => r.warehouse.name },
    { key: "unit", header: "Ед.", cell: (r) => r.product.unit || "—" },
    {
      key: "physical",
      header: "На складе",
      className: "whitespace-nowrap text-right tabular-nums",
      cell: qty("physical"),
    },
    {
      key: "reserved",
      header: "В резерве",
      className: "text-right tabular-nums text-muted",
      cell: qty("reserved"),
    },
    {
      key: "available",
      header: "Доступно",
      className: "whitespace-nowrap text-right tabular-nums",
      cell: (r) =>
        compareQty(r.available, "0") > 0 ? (
          <span className="font-semibold text-navy">{formatQty(r.available)}</span>
        ) : (
          <Badge tone={compareQty(r.available, "0") < 0 ? "bad" : "warn"}>
            {formatQty(r.available)}
          </Badge>
        ),
    },
  ];

  const filtered = !!(list.search || list.values.wh || list.values.project);

  return (
    <div>
      <Toolbar>
        <SearchInput
          value={list.search}
          onChange={(search) => list.set({ search })}
          placeholder="Товар или артикул"
        />
        {warehouses && (
          <Select
            className="w-auto max-w-60"
            value={list.values.wh}
            onChange={(e) => list.set({ wh: e.target.value })}
            aria-label="Склад"
          >
            <option value="">Все склады</option>
            {warehouses.map((w) => (
              <option key={w.code} value={w.code}>
                {w.label}
              </option>
            ))}
          </Select>
        )}
        <Input
          className="w-32"
          inputMode="numeric"
          placeholder="Объект №"
          aria-label="Номер объекта"
          value={list.values.project}
          onChange={(e) => list.set({ project: e.target.value.replace(/\D/g, "") })}
        />
      </Toolbar>
      {isError ? (
        <Alert>{getErrorMessage(error)}</Alert>
      ) : (
        <>
          <DataTable
            rows={rows}
            columns={columns}
            rowKey={rowKey}
            loading={isFetching}
            empty={
              <Empty title={filtered ? "Ничего не нашлось" : "Остатков пока нет"}>
                {filtered
                  ? "Измените запрос или фильтры."
                  : "Остатки появятся после первого поступления на вкладке «Движение»."}
              </Empty>
            }
          />
          {rows && rows.length > 0 && (
            <p className="mt-2 text-[12.5px] text-muted">
              Позиций: {rows.length}. «Доступно» — на складе за вычетом резерва.
            </p>
          )}
        </>
      )}
    </div>
  );
}
