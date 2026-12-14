import { toast } from "sonner";
import { actQueries } from "@/entities/finance";
import { labelOf } from "@/entities/meta";
import { objectSystemQueries, projectStatuses, useProjectSummary } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { remarkQueries, systemProgressQueries, systemStatuses } from "@/entities/site";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Button, Card, DateText } from "@/shared/ui";
import { useProject } from "../model/context";
import { HeaderExtra, Kpis, Tile } from "./bk";

/** «Кабинет заказчика»: объект глазами заказчика — без цен и себестоимости. */
export function ClientView() {
  const p = useProject();
  const canActs = usePermission("fin.docs");
  const canEdit = usePermission("projects.edit");
  const { data: summary } = useProjectSummary(p.id);
  const { data: remarks } = remarkQueries.useList({ project: p.id, status: "open", page_size: 1 });
  const { data: acts } = actQueries.useList(
    { project: p.id, status: "accepted", page_size: 1 },
    { enabled: canActs },
  );
  const systems = objectSystemQueries.useList({ ...LOOKUP_PAGE, project: p.id }).data?.results;
  const prog = systemProgressQueries.useList(LOOKUP_PAGE).data?.results;
  const ready = summary?.readiness;
  const open = remarks?.count ?? 0;
  return (
    <>
      <HeaderExtra sub="Так объект видит заказчик: без цен и себестоимости." />
      <Kpis>
        <Tile value={labelOf(projectStatuses, p.status)} label="Статус объекта" />
        <Tile
          value={ready?.v == null ? "—" : `${ready.v}%`}
          label={ready?.v == null && ready?.why ? `Готовность · ${ready.why}` : "Готовность"}
          accent
        />
        <Tile
          value={open}
          label="Открытых замечаний"
          tone={open ? "text-bad" : "text-ok"}
        />
        <Tile value={acts?.count ?? "—"} label="Подписанных актов" />
      </Kpis>
      <Card>
        <p>
          {p.address && (
            <>
              {p.address}
              <br />
            </>
          )}
          {p.plan_end && (
            <>
              Плановое окончание: <DateText value={p.plan_end} />
            </>
          )}
        </p>
        <div className="mt-3 rounded-card border border-line bg-surface p-4">
          <h3 className="mb-2 font-head text-base font-bold">Ссылка для заказчика</h3>
          {canEdit ? (
            <Button
              variant="primary"
              onClick={() =>
                toast.info("Ссылку на кабинет создаёт сервер: в API этой функции пока нет.")
              }
            >
              Создать ссылку
            </Button>
          ) : (
            <p className="text-muted">Ссылка не создана.</p>
          )}
        </div>
        {systems?.map((s) => {
          const r = prog?.find((x) => x.system === s.id);
          return (
            <p key={s.id} className="mt-3">
              <strong>{s.name}</strong> — {labelOf(systemStatuses, r?.status ?? "planned")},{" "}
              {r?.progress ?? 0}%
            </p>
          );
        })}
      </Card>
    </>
  );
}
