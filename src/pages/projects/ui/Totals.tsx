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

function Group({
  title,
  rows,
  tone,
}: {
  title: string;
  rows: [string, ReactNode][];
  tone?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-line bg-surface p-4 shadow-card",
        tone && "border-t-3 border-t-green",
      )}
    >
      <h3 className="mb-2.5 font-head text-base font-bold text-navy">{title}</h3>
      <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Деньги объекта четырьмя блоками, как на бэкенде: план, начислено, деньги, итог. */
export function FinanceTotals() {
  const p = useProject();
  const { data, error, isLoading } = useProjectFinanceSummary(p.id);
  if (error) return <Alert>{getErrorMessage(error)}</Alert>;
  if (isLoading) return <div className="h-40 animate-pulse rounded-card bg-surface2" />;
  if (!data) return null;
  const m = (v: string | undefined) =>
    v === undefined ? "—" : <Money value={v} currency={p.currency} />;
  const profit = data.profit !== undefined;
  return (
    <>
      <div className="rounded-card border border-line bg-surface px-4 py-3 text-sm shadow-card">
        <b>Результат {data.final ? "окончательный" : "предварительный"}</b>
        {!data.final && (
          <span className="text-muted">
            {" "}
            — объект ещё не закрыт финансово, цифры будут меняться.
          </span>
        )}
      </div>
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        <Group
          title="План"
          tone
          rows={[
            ["Договор", m(data.contract_total)],
            ["План себестоимости", m(data.plan_cost)],
            ...(profit
              ? ([["Прогноз результата", m(data.forecast)]] as [string, ReactNode][])
              : []),
          ]}
        />
        <Group
          title="Начисленный факт"
          rows={[
            ["Подписано актов", m(data.acts_signed)],
            ["Принятая выручка", m(data.revenue)],
            ["Расходы", m(data.expenses)],
            ...(profit
              ? ([
                  ["Вознаграждения", m(data.rewards_accrued)],
                  ["Прибыль до вознаграждений", m(data.profit_before_rewards)],
                  ["Прибыль", m(data.profit)],
                ] as [string, ReactNode][])
              : []),
          ]}
        />
        <Group
          title="Денежный факт"
          rows={[
            ["Получено", m(data.received)],
            ...(profit
              ? ([["Выплачено вознаграждений", m(data.rewards_paid)]] as [string, ReactNode][])
              : []),
            ["Баланс", m(data.cash)],
            ["Ждём оплату", m(data.receivable)],
          ]}
        />
      </div>
    </>
  );
}
