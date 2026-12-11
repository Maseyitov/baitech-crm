import { useState } from "react";
import { CrewLink } from "@/entities/crew";
import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import {
  planEventKinds,
  planEventQueries,
  planStatuses,
  planTone,
  trialCheckQueries,
  trialResults,
  trialTone,
  type PlanItem,
} from "@/entities/plan";
import { ProjectLink } from "@/entities/project";
import { formatQty } from "@/shared/lib/qty";
import { Badge, DateText, Empty, InfoList, Money, Segments, StatusBadge } from "@/shared/ui";
import { PlanActions } from "./PlanActions";
import { Progress } from "./Progress";
import { TrialPhotos } from "./TrialPhotos";

/** Лента: отметки исполнителя и проверки вперемешку, по времени. */
function History({ item }: { item: number }) {
  const events = planEventQueries.useList({ item, ordering: "-created_at", page_size: 100 });
  const checks = trialCheckQueries.useList({ item, ordering: "-checked_at", page_size: 100 });
  const rows = [
    ...(events.data?.results ?? []).map((e) => ({ kind: "event" as const, at: e.created_at, e })),
    ...(checks.data?.results ?? []).map((c) => ({ kind: "check" as const, at: c.checked_at, c })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  if (events.isLoading || checks.isLoading)
    return <div className="h-20 animate-pulse rounded-ctl bg-surface2" />;
  if (rows.length === 0)
    return (
      <Empty title="Отметок пока нет">Здесь появятся сдачи работы и результаты проверок.</Empty>
    );
  return (
    <ol className="space-y-3">
      {rows.map((r) =>
        r.kind === "event" ? (
          <li key={`e${r.e.id}`} className="rounded-ctl border border-line px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Badge tone="info">{labelOf(planEventKinds, r.e.kind)}</Badge>
              <span className="font-medium">{r.e.actor_name || <UserName id={r.e.actor} />}</span>
              <span className="text-muted">
                <DateText value={r.at} time />
              </span>
            </div>
            {r.e.comment && <p className="mt-1.5 text-sm whitespace-pre-line">{r.e.comment}</p>}
          </li>
        ) : (
          <li
            key={`c${r.c.id}`}
            className="rounded-ctl border border-line bg-surface2/50 px-3 py-2.5"
          >
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <StatusBadge options={trialResults} tones={trialTone} code={r.c.result} />
              <span className="font-medium">
                проверил {r.c.checked_by_name || <UserName id={r.c.checked_by} />}
              </span>
              <span className="text-muted">
                <DateText value={r.at} time />
              </span>
            </div>
            {r.c.comment && <p className="mt-1.5 text-sm whitespace-pre-line">{r.c.comment}</p>}
            <TrialPhotos trial={r.c.id} />
          </li>
        ),
      )}
    </ol>
  );
}

export function PlanItemDetails({ item: initial }: { item: PlanItem }) {
  const [i, setI] = useState(initial);
  const [tab, setTab] = useState<"info" | "history">(
    initial.status === "todo" ? "info" : "history",
  );
  return (
    <div>
      <PlanActions item={i} onChanged={setI} />
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <StatusBadge options={planStatuses} tones={planTone} code={i.status} />
        {i.status_changed_at && (
          <span className="text-[13px] text-muted">
            с <DateText value={i.status_changed_at} time />
          </span>
        )}
        <Progress item={i} />
      </div>
      <Segments
        items={[
          ["info", "Сведения"],
          ["history", "Сдачи и проверки"],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "info" ? (
        <InfoList
          items={[
            ["Объект", <ProjectLink id={i.project} />],
            ["Этап", i.stage],
            ["Что сделать", i.details],
            ["Исполнитель", i.executor || (i.assignee && <UserName id={i.assignee} />)],
            ["Команда", i.crew && <CrewLink id={i.crew} />],
            ["Объём", i.volume && formatQty(i.volume, i.unit)],
            ["Объём заказчика", i.customer_qty && formatQty(i.customer_qty, i.unit)],
            ["Заявлено", formatQty(i.claimed)],
            ["Принято", formatQty(i.checked)],
            ["Закрыто актами", formatQty(i.closed)],
            ["Расценка", i.rate && <Money value={i.rate} />],
            ["Начало по плану", i.start_date && <DateText value={i.start_date} />],
            ["Срок", i.due_date && <DateText value={i.due_date} />],
            ["Начало фактически", i.fact_start && <DateText value={i.fact_start} />],
            ["Окончание фактически", i.fact_end && <DateText value={i.fact_end} />],
            ["Источник фактических дат", i.fact_source],
            ["Причина отклонения", i.deviation],
            ["После работы", i.depends_on && `№${i.depends_on}`],
          ]}
        />
      ) : (
        <History item={i.id} />
      )}
    </div>
  );
}
