import type { ReactNode } from "react";
import { UserName } from "@/entities/employee";
import { objectSystemQueries, useProjectSummary, type Project } from "@/entities/project";
import { blockerQueries, systemProgressQueries } from "@/entities/site";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Card, CardTitle, DateText } from "@/shared/ui";

/** Паспорт: подпись сверху, значение под ней (как dl.pp у бэкенда). */
function Dl({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl>
      {items.map(([k, v]) => (
        <div key={k} className="border-b border-line py-[9px] last:border-0">
          <dt className="mb-0.5 text-right text-xs font-bold tracking-[0.04em] text-muted uppercase">
            {k}
          </dt>
          <dd className="min-w-0 text-[15px] font-[550] break-words">{v || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Готовность по системам: прогресс и вес каждой системы объекта, итог по объекту. */
function Systems({ project }: { project: number }) {
  const { data: systems } = objectSystemQueries.useList({
    ...LOOKUP_PAGE,
    project,
    ordering: "name",
  });
  const { data: progress } = systemProgressQueries.useList(LOOKUP_PAGE);
  const { data: summary } = useProjectSummary(project);
  const bySystem = new Map(progress?.results.map((p) => [p.system, p]));
  const ready = summary?.readiness;
  return (
    <Card>
      <CardTitle>Готовность по системам</CardTitle>
      {systems?.results.length === 0 && (
        <p className="text-[13px] text-muted">Системы не заведены</p>
      )}
      {systems?.results.map((s) => {
        const p = bySystem.get(s.id);
        return (
          <div key={s.id} className="mb-2.5">
            <div className="flex justify-between gap-2">
              <b className="text-sm">{s.name}</b>
              {p && <span className="text-[13px] text-muted">вес {p.weight || "—"}</span>}
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-track">
                <i className="block h-full bg-green" style={{ width: `${p?.progress ?? 0}%` }} />
              </span>
              <span className="text-[13px] tabular-nums">{p?.progress ?? 0}%</span>
            </div>
          </div>
        );
      })}
      {ready && (
        <p className="mt-2.5 text-[13px]">
          <b>Объект в целом:</b>{" "}
          {ready.v == null ? (
            <span className="text-muted italic">{ready.why || "—"}</span>
          ) : (
            `${ready.v}%`
          )}
        </p>
      )}
    </Card>
  );
}

function Blockers({ project }: { project: number }) {
  const { data } = blockerQueries.useList({
    project,
    status: "open",
    ordering: "due",
    page_size: 5,
  });
  return (
    <Card>
      <CardTitle>Текущие препятствия</CardTitle>
      {data?.results.length === 0 && (
        <p className="text-[13px] text-muted">Открытых препятствий не записано.</p>
      )}
      {data?.results.map((b) => (
        <div key={b.id} className="border-t border-row py-2 first:border-0 first:pt-0">
          <b className="text-sm">{b.title}</b>
          <div className="text-[13px] text-muted">
            {b.need && <>Нужно: {b.need}. </>}
            Отвечает {b.resp ? <UserName id={b.resp} /> : "—"}
            {b.due && (
              <>
                , срок <DateText value={b.due} />
              </>
            )}
          </div>
        </div>
      ))}
    </Card>
  );
}

/** Паспорт объекта, готовность по системам и препятствия — вторая строка главной объекта. */
export function ObjectGlance({ project: p }: { project: Project }) {
  return (
    <div className="grid gap-3.5 lg:grid-cols-2">
      <Card>
        <CardTitle>Паспорт объекта</CardTitle>
        <Dl
          items={[
            ["Код", p.code],
            ["Название", p.name],
            ["Заказчик", p.customer],
            ["Адрес", p.address],
            ["Контакт на объекте", p.site_contact],
            ["Руководитель проекта", p.pm && <UserName id={p.pm} />],
            ["Валюта", p.currency],
          ]}
        />
      </Card>
      <div className="space-y-3.5">
        <Systems project={p.id} />
        <Blockers project={p.id} />
      </div>
    </div>
  );
}
