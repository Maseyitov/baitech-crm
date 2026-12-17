import { ProjectFilter } from "@/widgets/dictionary";
import { useMemo } from "react";
import { Link } from "react-router";
import { usePermission } from "@/entities/session";
import { useProductOptions } from "@/entities/product";
import { useStockBalance, warehouseQueries, type StockBalance } from "@/entities/stock";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { getErrorMessage } from "@/shared/api";
import { useListParams } from "@/shared/lib/useListParams";
import { compareQty, formatQty } from "@/shared/lib/qty";
import {
  Alert,
  Badge,
  Button,
  Card,
  Chips,
  DataTable,
  Empty,
  SearchInput,
  Toolbar,
  type Column,
} from "@/shared/ui";
import { Download } from "lucide-react";

/** CSV для Excel: «;» и BOM, чтобы кириллица открылась без каракулей. */
function downloadCsv(name: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const text = "\ufeff" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

const rowKey = (r: StockBalance) => `${r.product.id}-${r.warehouse.id}`;

/**
 * Остатки по каждому товару на каждом складе. Сервер отдаёт весь список сразу
 * (без страниц), поэтому поиск по товару — на месте.
 */
export function StockBalanceTab({ project }: { project?: number } = {}) {
  const list = useListParams(["wh", "project"]);
  const canCatalog = usePermission("products.view");
  const canExport = usePermission("fin.export");
  const whList = warehouseQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }).data?.results;
  const current = whList?.find((w) => String(w.id) === list.values.wh);
  // Основной склад — это каталог: остаток там не ведётся (как на бэкенде).
  const isMain = current?.kind === "main";
  const catalog = useProductOptions();
  const { data, isFetching, isError, error } = useStockBalance({
    ...(list.values.wh && { wh: Number(list.values.wh) }),
    ...(project ? { project } : list.values.project && { project: Number(list.values.project) }),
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
  const withUnit = (r: StockBalance) =>
    `${formatQty(r.physical)}${r.product.unit ? ` ${r.product.unit}` : ""}`;
  const columns: Column<StockBalance>[] = [
    {
      key: "product",
      header: "Товар",
      cell: (r) => (
        <div className="min-w-0">
          {canCatalog ? (
            <Link
              to={`/catalog/${r.product.id}`}
              className="font-semibold text-ink hover:text-green"
            >
              {r.product.name}
            </Link>
          ) : (
            <strong>{r.product.name}</strong>
          )}
          {r.product.sku && <div className="text-[12.5px] text-muted">{r.product.sku}</div>}
        </div>
      ),
    },
    { key: "warehouse", header: "Склад", cell: (r) => r.warehouse.name },
    {
      key: "physical",
      header: "Остаток",
      className: "whitespace-nowrap text-right tabular-nums",
      cell: withUnit,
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
          <strong className="tabular-nums">{formatQty(r.available)}</strong>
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
        {!project && (
          <ProjectFilter value={list.values.project} onChange={(v) => list.set({ project: v })} />
        )}
        {canExport && rows && rows.length > 0 && !isMain && (
          <Button
            className="ml-auto min-h-8 px-2.5 text-[13px] font-semibold"
            onClick={() =>
              downloadCsv("Остатки.csv", [
                ["Товар", "Артикул", "Склад", "Остаток", "Ед.", "В резерве", "Доступно"],
                ...rows.map((r) => [
                  r.product.name,
                  r.product.sku,
                  r.warehouse.name,
                  formatQty(r.physical),
                  r.product.unit,
                  formatQty(r.reserved),
                  formatQty(r.available),
                ]),
              ])
            }
          >
            <Download size={14} /> Экспорт CSV
          </Button>
        )}
      </Toolbar>
      {whList && whList.length > 0 && (
        <Chips
          items={[
            ["", "Все склады"],
            ...whList.map((w): [string, string] => [String(w.id), w.name]),
          ]}
          value={list.values.wh ?? ""}
          onChange={(wh) => list.set({ wh })}
        />
      )}
      {isMain ? (
        <Card>
          <p className="text-muted">
            Основной склад — это каталог товаров: здесь есть всё, что в каталоге, остаток не
            ведётся. Берите товар запросом на свой склад.
          </p>
          {catalog ? (
            <ul className="mt-3 divide-y divide-line">
              {catalog.map((p) => (
                <li key={p.code} className="py-1.5 font-semibold">
                  {p.label}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-muted">Нет доступа к каталогу товаров.</p>
          )}
        </Card>
      ) : isError ? (
        <Alert>{getErrorMessage(error)}</Alert>
      ) : (
        <>
          <DataTable
            rows={rows}
            columns={columns}
            rowKey={rowKey}
            loading={isFetching}
            empty={
              <Empty title={filtered ? "Ничего не нашлось" : "На складе пока пусто"}>
                {filtered
                  ? "Измените запрос или фильтры."
                  : "Добавьте склад и оформите поступление или начальный остаток."}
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
