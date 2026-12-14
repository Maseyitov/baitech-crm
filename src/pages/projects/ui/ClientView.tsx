import type { ReactNode } from "react";
import { actQueries } from "@/entities/finance";
import { labelOf } from "@/entities/meta";
import { projectStatuses, useProjectSummary } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { remarkQueries } from "@/entities/site";
import { Card, DateText } from "@/shared/ui";
import { useProject } from "../model/context";

function Tile({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="flex items-baseline gap-2.5 rounded-card border border-line bg-surface px-4 py-3 shadow-card">
      <b className="font-head text-2xl text-green tabular-nums">{value}</b>
      <span className="text-[12.5px] text-muted">{label}</span>
    </div>
  );
}

/** «Кабинет заказчика»: объект глазами заказчика — без цен и себестоимости. */
export function ClientView() {
  const p = useProject();
  const canActs = usePermission("fin.docs");
  const { data: summary } = useProjectSummary(p.id);
  const { data: remarks } = remarkQueries.useList({ project: p.id, status: "open", page_size: 1 });
  const { data: acts } = actQueries.useList(
    { project: p.id, status: "accepted", page_size: 1 },
    { enabled: canActs },
  );
  const ready = summary?.readiness.v;
  return (
    <>
      <p className="text-[13px] text-muted">Так объект видит заказчик: без цен и себестоимости.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Tile
          value={<span className="text-ink">{labelOf(projectStatuses, p.status)}</span>}
          label="Статус объекта"
        />
        <Tile value={ready == null ? "—" : `${ready}%`} label="Готовность" />
        <Tile value={remarks?.count ?? "—"} label="Открытых замечаний" />
        {canActs && <Tile value={acts?.count ?? "—"} label="Принятых актов" />}
      </div>
      <Card>
        <div className="text-sm font-semibold">{p.address || "Адрес не указан"}</div>
        <div className="text-sm">
          Плановое окончание: <DateText value={p.plan_end} />
        </div>
        <div className="mt-3 rounded-ctl border border-line p-3">
          <h3 className="font-head font-bold text-navy">Ссылка для заказчика</h3>
          <p className="mt-1 text-[13px] text-muted">
            Ссылку на кабинет создаёт сервер. В API её пока нет — как только бэкенд добавит её,
            здесь появится кнопка «Создать ссылку».
          </p>
        </div>
      </Card>
    </>
  );
}
