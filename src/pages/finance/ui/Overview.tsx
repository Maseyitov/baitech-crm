import { Link } from "react-router";
import {
  expenseQueries,
  paymentQueries,
  useFinanceSummaries,
  type ProjectFinanceSummary,
} from "@/entities/finance";
import { projectQueries } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { RecordCreateButton } from "@/widgets/dictionary";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Card, HeadCard, Money } from "@/shared/ui";
import { expenseConfig, paymentConfig } from "../configs";
import { Kpi } from "./Kpi";
import { num } from "./num";

type Key = "revenue" | "received" | "receivable" | "expenses" | "profit";

/** «Финансы по объектам» — как finance/overview.html у бэкенда: итоги и таблица объектов. */
export function FinanceOverview() {
  const showProfit = usePermission("fin.profit");
  const projects = projectQueries.useList({ ...LOOKUP_PAGE, ordering: "name" });
  const list = projects.data?.results ?? [];
  const summaries = useFinanceSummaries(list.map((p) => p.id));

  const rows = list.map((p, i) => ({
    p,
    s: summaries[i]?.data as ProjectFinanceSummary | undefined,
  }));
  // Пока что-то не загрузилось (или не загрузится), итог неизвестен — не показываем ложный 0.
  const known = projects.isSuccess && summaries.every((s) => s.isSuccess);
  const total = (k: Key) => (known ? rows.reduce((acc, r) => acc + num(r.s?.[k]), 0) : null);
  const cols: [Key, string][] = [
    ["revenue", "Выручка"],
    ["received", "Получено"],
    ["receivable", "Ждём оплату"],
    ["expenses", "Расходы"],
    ...(showProfit ? ([["profit", "Прибыль"]] as [Key, string][]) : []),
  ];

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-end gap-2 max-sm:*:flex-1">
        <RecordCreateButton config={expenseConfig} queries={expenseQueries}>
          Добавить расход
        </RecordCreateButton>
        <RecordCreateButton config={paymentConfig} queries={paymentQueries}>
          Добавить поступление
        </RecordCreateButton>
      </div>

      <HeadCard title="Финансы по объектам" />

      <div className="flex flex-wrap gap-3">
        <Kpi value={total("revenue")} label="Выручка по договорам" />
        <Kpi value={total("received")} label="Получено" tone="ok" />
        <Kpi
          value={total("receivable")}
          label="Ждём оплату"
          tone={total("receivable") ? "bad" : "ok"}
        />
        <Kpi value={total("expenses")} label="Расходы" />
        {showProfit && <Kpi value={total("profit")} label="Прибыль" tone="ok" />}
      </div>

      {projects.error && <Alert>{getErrorMessage(projects.error)}</Alert>}

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm max-sm:min-w-0">
            <thead>
              <tr className="border-b border-line bg-surface2 text-left text-[12.5px] text-muted max-sm:hidden">
                <th className="px-4 py-2.5 font-semibold">Объект</th>
                {cols.map(([k, l]) => (
                  <th key={k} className="px-4 py-2.5 text-right font-semibold">
                    {l}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {projects.isPending &&
                [0, 1, 2].map((i) => (
                  <tr key={i}>
                    <td colSpan={cols.length + 1} className="px-4 py-3">
                      <div className="h-5 animate-pulse rounded bg-surface2" />
                    </td>
                  </tr>
                ))}
              {projects.isSuccess && rows.length === 0 && (
                <tr>
                  <td colSpan={cols.length + 1} className="px-4 py-8 text-center text-muted">
                    Объектов пока нет
                  </td>
                </tr>
              )}
              {rows.map(({ p, s }) => (
                <tr
                  key={p.id}
                  className="border-b border-line last:border-0 hover:bg-surface2/60 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-3 max-sm:gap-y-1 max-sm:px-4 max-sm:py-3"
                >
                  <td className="px-4 py-3 max-sm:col-span-2 max-sm:p-0 max-sm:pb-1">
                    <Link
                      to={`/projects/${p.id}/finance`}
                      className="font-semibold text-info-ink hover:underline"
                    >
                      {p.name}
                    </Link>
                    {p.customer && <div className="text-[13px] text-muted">{p.customer}</div>}
                  </td>
                  {cols.map(([k, l]) => (
                    <td
                      key={k}
                      className="px-4 py-3 text-right max-sm:flex max-sm:justify-between max-sm:gap-2 max-sm:p-0 max-sm:text-[13px]"
                    >
                      <span className="text-muted sm:hidden">{l}</span>
                      {s ? <Money value={s[k] ?? "0"} /> : <span className="text-muted">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
