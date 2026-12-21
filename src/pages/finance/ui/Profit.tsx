import { Link } from "react-router";
import { useFinanceSummaries, type ProjectFinanceSummary } from "@/entities/finance";
import { projectQueries } from "@/entities/project";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Badge, BkTable, Card, HeadCard, Money, Td } from "@/shared/ui";
import { Kpi } from "./Kpi";
import { num } from "./num";

/** «Прибыль по объектам» — как finance/profit.html у бэкенда. */
export function ProfitPage() {
  const projects = projectQueries.useList({ ...LOOKUP_PAGE, ordering: "name" });
  const list = projects.data?.results ?? [];
  const summaries = useFinanceSummaries(list.map((p) => p.id));
  const rows = list.map((p, i) => ({
    p,
    s: summaries[i]?.data as ProjectFinanceSummary | undefined,
  }));
  // Пока что-то не загрузилось (или не загрузится), итог неизвестен — не показываем ложный 0.
  const known = projects.isSuccess && summaries.every((s) => s.isSuccess);
  const total = (k: keyof ProjectFinanceSummary) =>
    known ? rows.reduce((acc, r) => acc + num(r.s?.[k] as string | number | undefined), 0) : null;
  const m = (v: string | number | null | undefined) =>
    v == null ? <span className="text-muted">—</span> : <Money value={v} />;

  return (
    <div className="space-y-3.5">
      <HeadCard title="Прибыль по объектам" />
      <div className="flex flex-wrap gap-3">
        <Kpi value={total("acts_signed")} label="Принятая выручка" />
        <Kpi value={total("expenses")} label="Расходы" />
        <Kpi value={total("rewards_accrued")} label="Вознаграждения" />
        <Kpi value={total("profit")} label="Прибыль" tone="ok" />
      </div>
      {projects.error && <Alert>{getErrorMessage(projects.error)}</Alert>}
      <Card className="p-0">
        {projects.isPending ? (
          <div className="m-4 h-24 animate-pulse rounded bg-surface2" />
        ) : (
          <BkTable
            head={["Объект", "Принятая выручка", "Расходы", "Вознаграждения", "Прибыль", "Маржа"]}
            right={[1, 2, 3, 4, 5]}
            empty="Объектов пока нет"
            hasRows={rows.length > 0}
          >
            {rows.map(({ p, s }) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <Td>
                  <Link
                    to={`/projects/${p.id}/finance`}
                    className="font-semibold text-info-ink hover:underline"
                  >
                    {p.name}
                  </Link>
                  {s && !s.final && (
                    <span className="ml-2 align-middle">
                      <Badge>предварительно</Badge>
                    </span>
                  )}
                </Td>
                <Td right>{m(s?.acts_signed)}</Td>
                <Td right>{m(s?.expenses)}</Td>
                <Td right>{m(s?.rewards_accrued)}</Td>
                <Td right>
                  <strong>{m(s?.profit)}</strong>
                </Td>
                <Td right>{s?.margin != null ? `${s.margin}%` : "—"}</Td>
              </tr>
            ))}
          </BkTable>
        )}
      </Card>
    </div>
  );
}
