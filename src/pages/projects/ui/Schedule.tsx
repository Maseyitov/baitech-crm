import { useState } from "react";
import dayjs from "dayjs";
import { toast } from "sonner";
import { useCrewOptions } from "@/entities/crew";
import { UserName } from "@/entities/employee";
import { planItemQueries, type PlanItem } from "@/entities/plan";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE, lookupLabel } from "@/shared/lib/lookup";
import { cn } from "@/shared/lib/cn";
import { Alert, Button, Card, CardTitle, Empty, Input } from "@/shared/ui";
import { useProject } from "../model/context";
import { doneShare, healthOf, itemRange, weekScale } from "../model/timeline";

type Scale = NonNullable<ReturnType<typeof weekScale>>;

/** Вкладка «График задач»: каждая работа — полоса на общей шкале, сроки меняются тут же. */
export function ProjectSchedule() {
  const p = useProject();
  const canEdit = usePermission("plan.edit");
  const crews = useCrewOptions();
  const { data, isLoading, error } = planItemQueries.useList({
    ...LOOKUP_PAGE,
    project: p.id,
    ordering: "position",
  });

  if (error) return <Alert>{getErrorMessage(error)}</Alert>;
  const items = data?.results ?? [];
  const scale = weekScale(items);

  return (
    <Card>
      <CardTitle>График работ</CardTitle>
      {isLoading ? (
        <div className="h-24 animate-pulse rounded-ctl bg-surface2" />
      ) : !items.length ? (
        <Empty title="Работ пока нет">Добавьте работы в «График работ».</Empty>
      ) : (
        <div className="divide-y divide-line border-t-2 border-ink/80">
          {items.map((i) => (
            <Row
              key={i.id}
              item={i}
              scale={scale}
              canEdit={canEdit}
              crew={lookupLabel(crews, i.crew)}
            />
          ))}
        </div>
      )}
    </Card>
  );
}

function Row({
  item: i,
  scale,
  canEdit,
  crew,
}: {
  item: PlanItem;
  scale: Scale | null;
  canEdit: boolean;
  crew: string;
}) {
  const update = planItemQueries.useUpdate();
  const [start, setStart] = useState(i.start_date ?? "");
  const [due, setDue] = useState(i.due_date ?? "");
  const r = itemRange(i);
  const health = healthOf(i);
  const changed = start !== (i.start_date ?? "") || due !== (i.due_date ?? "");
  const bad = !!start && !!due && dayjs(due).isBefore(start);

  const save = () =>
    update.mutate(
      { id: i.id, data: { start_date: start || null, due_date: due || null } },
      {
        onSuccess: () => toast.success("Сроки сохранены"),
        onError: (e) => toast.error(getErrorMessage(e)),
      },
    );

  return (
    <div className="grid gap-x-6 gap-y-2 py-3 md:grid-cols-[minmax(220px,1fr)_2fr]">
      <div className="min-w-0">
        <div className="font-semibold text-ink">{i.title}</div>
        <div className="text-[12.5px] text-muted">
          {i.status === "accepted" ? "Принято" : "Назначено"}
          {crew ? (
            <> · Команда {crew}</>
          ) : i.assignee ? (
            <>
              {" "}
              · <UserName id={i.assignee} />
            </>
          ) : null}
        </div>
      </div>
      <div className="relative h-4 self-center rounded-full bg-track">
        {scale && r && (
          <div
            title={`${r[0].format("DD.MM.YYYY")} — ${r[1].format("DD.MM.YYYY")}`}
            className={cn(
              "absolute inset-y-0 overflow-hidden rounded-full",
              health === "late" ? "bg-bad/70" : "bg-info/60",
            )}
            style={{
              left: `${scale.at(r[0]) * 100}%`,
              width: `max(8px, ${(((r[1].diff(r[0], "day") + 1) / scale.days) * 100).toFixed(3)}%)`,
            }}
          >
            <i className="block h-full bg-green" style={{ width: `${doneShare(i) * 100}%` }} />
          </div>
        )}
        {!r && (
          <span className="absolute inset-0 grid place-items-center text-[11px] text-muted">
            сроки не заданы
          </span>
        )}
      </div>
      {canEdit && (
        <div className="flex flex-wrap items-center gap-2 md:col-span-2">
          <Input
            type="date"
            className="w-auto"
            aria-label="Начало"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
          <Input
            type="date"
            className="w-auto"
            aria-label="Срок"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
          <Button size="sm" disabled={!changed || bad || update.isPending} onClick={save}>
            Сохранить
          </Button>
          {bad && <span className="text-[12.5px] text-bad">Срок раньше начала</span>}
        </div>
      )}
    </div>
  );
}
