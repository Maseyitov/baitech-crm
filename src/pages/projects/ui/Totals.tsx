import type { ReactNode } from "react";
import { useProjectFinanceSummary } from "@/entities/finance";
import { estimateLineQueries } from "@/entities/sales";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { cn } from "@/shared/lib/cn";
import { Alert, Money } from "@/shared/ui";
import { useProject } from "../model/context";

function Tile({ value, label, accent }: { value: ReactNode; label: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline gap-2 rounded-card border border-line bg-surface px-4 py-3 shadow-card">
      <b className={cn("font-head text-xl tabular-nums", accent ? "text-green" : "text-ink")}>
        {value}
      </b>
      <span className="text-[12.5px] text-muted">{label}</span>
    </div>
  );
}

const sum = (rows: { qty: string; v?: string }[]) =>
  rows.reduce((s, r) => s + Number(r.qty) * Number(r.v ?? 0), 0).toFixed(2);

/** Итоги сметы над строками: база для заказчика, себестоимость, доп. работы, всего. */
export function EstimateTotals() {
  const p = useProject();
  const { data } = estimateLineQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const rows = data?.results ?? [];
  if (rows.length && rows[0].sale === undefined) return null; // нет права fin.budget
  const base = rows.filter((r) => !r.is_extra);
  const extra = rows.filter((r) => r.is_extra);
  const m = (v: string) => <Money value={v} currency={p.currency} />;
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Tile
        value={m(sum(base.map((r) => ({ qty: r.qty, v: r.sale }))))}
        label="База: для заказчика"
      />
      <Tile
        value={m(sum(base.map((r) => ({ qty: r.qty, v: r.cost }))))}
        label="База: себестоимость"
      />
      <Tile value={m(sum(extra.map((r) => ({ qty: r.qty, v: r.sale }))))} label="Доп. работы" />
      <Tile value={m(sum(rows.map((r) => ({ qty: r.qty, v: r.sale }))))} label="Всего" accent />
    </div>
  );
}

/** Деньги объекта: договоры, акты, поступления, расходы, прибыль. */
export function FinanceTotals() {
  const p = useProject();
  const { data, error, isLoading } = useProjectFinanceSummary(p.id);
  if (error) return <Alert>{getErrorMessage(error)}</Alert>;
  if (isLoading) return <div className="h-20 animate-pulse rounded-card bg-surface2" />;
  if (!data) return null;
  const m = (v: string | undefined) => <Money value={v ?? "0"} currency={p.currency} />;
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Tile value={m(data.contract_total)} label="Сумма договоров" />
      <Tile value={m(data.acts_signed)} label="Подписано актов" />
      <Tile value={m(data.received)} label="Получено" />
      <Tile value={m(data.receivable)} label="Ждём оплату" />
      <Tile value={m(data.plan_cost)} label="Плановая себестоимость" />
      <Tile value={m(data.expenses)} label="Расходы" />
      <Tile value={m(data.cash)} label="Деньги на объекте" />
      {data.profit !== undefined && (
        <Tile value={m(data.profit)} label={data.final ? "Прибыль" : "Прибыль (прогноз)"} accent />
      )}
    </div>
  );
}
