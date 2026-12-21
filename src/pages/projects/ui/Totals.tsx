import type { ReactNode } from "react";
import { useProjectFinanceSummary } from "@/entities/finance";
import { estimateLineQueries } from "@/entities/sales";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Money } from "@/shared/ui";
import { Kpis, Tile } from "./bk";
import { useProject } from "../model/context";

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
  const m = (v: string) => Number(v).toLocaleString("ru-RU", { maximumFractionDigits: 2 });
  return (
    <Kpis>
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
    </Kpis>
  );
}

function Group({ title, rows }: { title: string; rows: [string, ReactNode][] }) {
  return (
    <div className="relative flex flex-col gap-2 overflow-hidden rounded-2xl border border-line bg-surface px-4 pt-[18px] pb-4 shadow-card">
      <span className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-green to-navy" />
      <h3 className="font-head text-[17px] font-bold text-navy">{title}</h3>
      <dl className="grid grid-cols-[minmax(120px,38%)_1fr] gap-x-3 gap-y-[7px]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-[13.5px] text-muted">{k}</dt>
            <dd className="tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Деньги объекта четырьмя карточками, как на бэкенде: план, обязательства, начислено, деньги. */
export function FinanceTotals() {
  const p = useProject();
  const { data, error, isLoading } = useProjectFinanceSummary(p.id);
  if (error) return <Alert>{getErrorMessage(error)}</Alert>;
  if (isLoading) return <div className="h-40 animate-pulse rounded-card bg-surface2" />;
  if (!data) return null;
  const m = (v: string | undefined) => (v === undefined ? "—" : <Money value={v} />);
  const profit = data.profit !== undefined;
  return (
    <>
      {!data.final && (
        <div className="rounded-card border border-warn-line bg-warn-soft px-4 py-3 text-warn-ink shadow-card">
          <strong>Результат предварительный:</strong> объект ещё не закрыт финансово
        </div>
      )}
      <div className="grid [grid-template-columns:repeat(auto-fill,minmax(310px,1fr))] gap-3.5">
        <Group
          title="План"
          rows={[
            ["Договор", m(data.contract_total)],
            ["Выручка по смете", m(data.revenue)],
            ["План себестоимости", m(data.plan_cost)],
            ["Прогноз результата", m(data.forecast)],
          ]}
        />
        <Group
          title="Обязательства"
          rows={[
            ["Договорённости", "—"],
            ["Удержание заказчика", "—"],
          ]}
        />
        <Group
          title="Начисленный факт"
          rows={[
            ["Принятая выручка", m(data.acts_signed)],
            ["Расходы", m(data.expenses)],
            ["Вознаграждения", m(data.rewards_accrued)],
            ...(profit
              ? ([
                  [
                    "Прибыль",
                    <>
                      <strong>{m(data.profit)}</strong>
                      {data.margin != null && <> · {data.margin}%</>}
                    </>,
                  ],
                ] as [string, ReactNode][])
              : []),
          ]}
        />
        <Group
          title="Денежный факт"
          rows={[
            ["Получено", m(data.received)],
            ["Выплачено", m(data.rewards_paid)],
            ["Баланс", m(data.cash)],
            ["Ждём оплату", m(data.receivable)],
          ]}
        />
      </div>
    </>
  );
}
