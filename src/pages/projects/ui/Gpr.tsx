import dayjs from "dayjs";
import { Link } from "react-router";
import { Download, Pencil } from "lucide-react";
import { useCrewOptions } from "@/entities/crew";
import { UserName } from "@/entities/employee";
import { planItemQueries, planStatuses, planTone, type PlanItem } from "@/entities/plan";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE, lookupLabel } from "@/shared/lib/lookup";
import { formatQty } from "@/shared/lib/qty";
import { cn } from "@/shared/lib/cn";
import { Alert, Button, Card, DateText, Empty, StatusBadge } from "@/shared/ui";
import { useProject } from "../model/context";
import {
  byStage,
  daysOf,
  doneShare,
  downloadCsv,
  healthOf,
  itemRange,
  weekScale,
} from "../model/timeline";

const WEEK = 30; // ширина недели на шкале, px

const barColor = {
  done: "bg-green",
  late: "bg-bad",
  plan: "bg-info",
} as const;

function Legend() {
  const dot = (c: string, label: string) => (
    <span className="inline-flex items-center gap-1.5">
      <i className={cn("inline-block h-2.5 w-4 rounded-sm", c)} />
      {label}
    </span>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-muted">
      {dot("bg-info", "План")}
      {dot("bg-green", "Выполнено")}
      {dot("bg-bad", "Отстаёт")}
      <span className="inline-flex items-center gap-1.5">
        <i className="inline-block h-3 w-0.5 bg-warn" />
        Текущая неделя
      </span>
    </div>
  );
}

/**
 * ГПР — график производства работ: работы плана объекта по этапам,
 * таблица слева и полосы по неделям справа, как на бэкенде.
 */
export function ProjectGpr() {
  const p = useProject();
  const canEdit = usePermission("plan.edit");
  const crews = useCrewOptions();
  const { data, isLoading, error } = planItemQueries.useList({
    ...LOOKUP_PAGE,
    project: p.id,
    ordering: "position",
  });

  if (error) return <Alert>{getErrorMessage(error)}</Alert>;
  if (isLoading) return <Card className="h-60 animate-pulse" />;

  const items = data?.results ?? [];
  const scale = weekScale(items);
  const groups = byStage(items);
  const accepted = items.filter((i) => i.status === "accepted").length;
  const ready = items.length ? Math.round((accepted / items.length) * 100) : 0;
  const today = dayjs();
  const todayX =
    scale && !today.isBefore(scale.from) && !today.isAfter(scale.to) && scale.at(today);
  const width = (scale?.weeks.length ?? 0) * WEEK;

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      [
        "№",
        "Этап",
        "Наименование работ",
        "Исполнитель",
        "Объём",
        "Длит., дн.",
        "Начало",
        "Окончание",
        "Статус",
      ],
    ];
    groups.forEach(([stage, list], g) =>
      list.forEach((i, n) => {
        const r = itemRange(i);
        rows.push([
          `${g + 1}.${n + 1}`,
          stage,
          i.title,
          i.executor || lookupLabel(crews, i.crew),
          i.volume ? formatQty(i.volume, i.unit) : "",
          r ? daysOf(r) : "",
          r ? r[0].format("DD.MM.YYYY") : "",
          r ? r[1].format("DD.MM.YYYY") : "",
          planStatuses.find((s) => s.code === i.status)?.label ?? i.status,
        ]);
      }),
    );
    downloadCsv(`ГПР ${p.code || p.name}.csv`, rows);
  };

  return (
    <>
      <Card>
        <h3 className="font-head text-lg font-bold text-navy uppercase">
          График производства работ (ГПР)
        </h3>
        <p className="mt-1 text-[13px] text-muted">
          Объект: {p.name}
          {p.customer && <> · Заказчик: {p.customer}</>}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
          <span className="rounded-full bg-surface2 px-3 py-1">
            Дата начала работ:{" "}
            <b>{scale ? <DateText value={scale.from.format("YYYY-MM-DD")} /> : "—"}</b>
          </span>
          <span className="rounded-full bg-surface2 px-3 py-1">
            Готовность: <b>{ready}%</b>
          </span>
          <span className="rounded-full bg-surface2 px-3 py-1">
            Работ: <b>{items.length}</b>
          </span>
          {scale && (
            <span className="rounded-full bg-surface2 px-3 py-1 font-semibold">
              {scale.from.format("DD.MM.YYYY")} — {scale.to.format("DD.MM.YYYY")}
            </span>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {canEdit && (
            <Link to="/tasks/plan">
              <Button variant="primary" size="sm">
                <Pencil size={14} /> Редактировать
              </Button>
            </Link>
          )}
          <Button size="sm" onClick={exportCsv} disabled={!items.length}>
            <Download size={14} /> Скачать Excel
          </Button>
        </div>
        <div className="mt-3">
          <Legend />
        </div>
      </Card>

      <Card className="p-0">
        {!items.length ? (
          <Empty title="В графике пока нет работ">
            Добавьте работы в «График работ» — они появятся здесь по этапам.
          </Empty>
        ) : (
          <div className="max-h-[75vh] [scrollbar-width:thin] overflow-auto">
            <table className="w-full border-separate border-spacing-0 text-[13px]">
              <thead className="sticky top-0 z-10 bg-surface2 text-[11.5px] font-semibold text-muted">
                <tr>
                  {[
                    "№ п/п",
                    "Наименование работ",
                    "Исполнитель",
                    "Объём",
                    "Длит., дн.",
                    "Начало (план)",
                    "Окончание (план)",
                    "Статус",
                  ].map((h) => (
                    <th key={h} className="border-b border-line px-2.5 py-2 text-left">
                      {h}
                    </th>
                  ))}
                  <th className="border-b border-line p-0" style={{ minWidth: width }}>
                    <div className="flex">
                      {scale?.weeks.map((w) => (
                        <span
                          key={w.valueOf()}
                          style={{ width: WEEK }}
                          className="flex-none border-l border-line py-2 text-center text-[10px] font-medium"
                        >
                          {w.format("DD.MM")}
                        </span>
                      ))}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {groups.map(([stage, list], g) => (
                  <GprGroup
                    key={stage}
                    title={`Этап ${g + 1}. ${stage}`}
                    num={g + 1}
                    items={list}
                    crews={crews}
                    scale={scale}
                    todayX={todayX === false || todayX === null ? null : todayX}
                    width={width}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

function GprGroup({
  title,
  num,
  items,
  crews,
  scale,
  todayX,
  width,
}: {
  title: string;
  num: number;
  items: PlanItem[];
  crews: ReturnType<typeof useCrewOptions>;
  scale: ReturnType<typeof weekScale>;
  todayX: number | null;
  width: number;
}) {
  return (
    <>
      <tr>
        <td
          colSpan={9}
          className="border-b border-line bg-surface2/60 px-2.5 py-2 font-bold text-navy uppercase"
        >
          {title}
        </td>
      </tr>
      {items.map((i, n) => {
        const r = itemRange(i);
        const health = healthOf(i);
        return (
          <tr key={i.id} className="align-top hover:bg-row-hover">
            <td className="border-b border-line px-2.5 py-2 text-center tabular-nums">
              {num}.{n + 1}
            </td>
            <td className="min-w-56 border-b border-line px-2.5 py-2">
              <div className="font-medium text-ink">{i.title}</div>
              {i.details && <div className="text-[12px] text-muted">{i.details}</div>}
            </td>
            <td className="border-b border-line px-2.5 py-2 font-medium text-info">
              {i.executor ||
                lookupLabel(crews, i.crew) ||
                (i.assignee ? <UserName id={i.assignee} /> : "—")}
            </td>
            <td className="border-b border-line px-2.5 py-2 whitespace-nowrap">
              {i.volume ? formatQty(i.volume, i.unit) : "—"}
            </td>
            <td className="border-b border-line px-2.5 py-2 text-center tabular-nums">
              {r ? daysOf(r) : "—"}
            </td>
            <td className="border-b border-line px-2.5 py-2">
              <DateText value={r ? r[0].format("YYYY-MM-DD") : null} />
            </td>
            <td className="border-b border-line px-2.5 py-2">
              <DateText value={r ? r[1].format("YYYY-MM-DD") : null} />
            </td>
            <td className="border-b border-line px-2.5 py-2">
              <StatusBadge options={planStatuses} tones={planTone} code={i.status} />
            </td>
            <td className="border-b border-line p-0">
              <div
                className="relative h-full min-h-10"
                style={{
                  width,
                  backgroundImage: `repeating-linear-gradient(to right, var(--color-line) 0 1px, transparent 1px ${WEEK}px)`,
                }}
              >
                {todayX !== null && (
                  <i
                    className="absolute inset-y-0 z-[1] w-0.5 bg-warn"
                    style={{ left: `${todayX * 100}%` }}
                  />
                )}
                {scale && r && (
                  <div
                    title={`${r[0].format("DD.MM.YYYY")} — ${r[1].format("DD.MM.YYYY")}`}
                    className={cn(
                      "absolute top-1/2 h-4 -translate-y-1/2 overflow-hidden rounded-sm opacity-90",
                      health === "late" ? "bg-bad/80" : "bg-info/75",
                    )}
                    style={{
                      left: `${scale.at(r[0]) * 100}%`,
                      width: `max(6px, ${((daysOf(r) / scale.days) * 100).toFixed(3)}%)`,
                    }}
                  >
                    <i
                      className={cn("block h-full", barColor.done)}
                      style={{ width: `${doneShare(i) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            </td>
          </tr>
        );
      })}
    </>
  );
}
