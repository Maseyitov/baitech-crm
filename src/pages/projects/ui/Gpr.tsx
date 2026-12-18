import dayjs from "dayjs";
import { Link } from "react-router";
import { Download, Pencil } from "lucide-react";
import { useCrewOptions } from "@/entities/crew";
import { UserName } from "@/entities/employee";
import { planItemQueries, planStatuses, type PlanItem } from "@/entities/plan";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE, lookupLabel } from "@/shared/lib/lookup";
import { formatQty } from "@/shared/lib/qty";
import { cn } from "@/shared/lib/cn";
import { Alert, Button, Card, DateText, Empty } from "@/shared/ui";
import { useProject } from "../model/context";
import { HeaderExtra } from "./bk";
import { byStage, daysOf, downloadCsv, healthOf, itemRange, weekScale } from "../model/timeline";

function Legend() {
  const dot = (c: string, label: string) => (
    <span className="inline-flex items-center gap-1.5">
      <i className={cn("inline-block h-2.5 w-4 rounded-sm", c)} />
      {label}
    </span>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px]">
      {dot("bg-[#4f86d9]", "План")}
      {dot("bg-[#3aa66b]", "Выполнено")}
      {dot("bg-[#d9534f]", "Отстаёт")}
      <span className="inline-flex items-center gap-1.5">
        <i className="inline-block h-3.5 w-[3px] bg-[#f0a020]" />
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
  const nowWeek =
    scale?.weeks.findIndex((w) => !today.isBefore(w, "day") && today.isBefore(w.add(7, "day"))) ??
    -1;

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
      <HeaderExtra
        sub={
          <>
            График производственных работ
            {p.code && (
              <>
                {" "}
                · код <strong>{p.code}</strong>
              </>
            )}
          </>
        }
      />
      <Card>
        <h3 className="font-head text-[18px] font-bold uppercase">
          График производства работ (ГПР)
        </h3>
        <p className="mt-1 text-[14px] text-muted">
          Объект: {p.name}
          {p.customer && <> | Заказчик: {p.customer}</>}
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
            <Link to="/work-plan/items">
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

      {!items.length ? (
        <Card>
          <Empty title="В графике пока нет работ">
            Добавьте работы в «План работ» — они появятся здесь по этапам.
          </Empty>
        </Card>
      ) : (
        <div className="max-h-[78vh] [scrollbar-width:thin] overflow-auto rounded-[10px] border border-line bg-surface">
          <table className="min-w-full border-separate border-spacing-0 text-[13.6px]">
            <thead className="sticky top-0 z-10">
              <tr>
                {[
                  ["№ п/п", "min-w-[52px]"],
                  ["Наименование работ", "min-w-[260px]"],
                  ["Исполнитель", "min-w-[130px]"],
                  ["Осн. физ. объёмы", "min-w-[120px]"],
                  ["Длит., дн.", "min-w-[70px]"],
                  ["Начало (план)", "min-w-[110px]"],
                  ["Окончание (план)", "min-w-[110px]"],
                  ["Статус", "min-w-[120px]"],
                ].map(([h, w]) => (
                  <th key={h} className={cn(gth, w)}>
                    {h}
                  </th>
                ))}
                {scale?.weeks.map((w, k) => (
                  <th
                    key={w.valueOf()}
                    className={cn(
                      gth,
                      "h-[58px] min-w-[44px] rotate-180 px-0.5 text-[11.5px] font-semibold [writing-mode:vertical-rl]",
                      k === nowWeek && "shadow-[inset_2px_0_0_#f0a020,inset_-2px_0_0_#f0a020]",
                    )}
                  >
                    {w.format("DD.MM.YY")}
                  </th>
                ))}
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
                  nowWeek={nowWeek}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

const gth =
  "border-r border-b border-line bg-surface2 px-2 py-1.5 text-center align-middle font-bold";
const gtd = "border-r border-b border-line px-2 py-1.5 align-top";
const cell = { plan: "bg-[#4f86d9]", done: "bg-[#3aa66b]", late: "bg-[#d9534f]" } as const;

function GprGroup({
  title,
  num,
  items,
  crews,
  scale,
  nowWeek,
}: {
  title: string;
  num: number;
  items: PlanItem[];
  crews: ReturnType<typeof useCrewOptions>;
  scale: ReturnType<typeof weekScale>;
  nowWeek: number;
}) {
  const weeks = scale?.weeks ?? [];
  return (
    <>
      <tr>
        <td
          colSpan={8 + weeks.length}
          className="border-b border-line bg-surface2 px-2 py-2 font-bold uppercase"
        >
          {title}
        </td>
      </tr>
      {items.map((i, n) => {
        const r = itemRange(i);
        const health = healthOf(i);
        const st = planStatuses.find((x) => x.code === i.status)?.label ?? i.status;
        return (
          <tr key={i.id} className={cn(health === "done" && "text-muted")}>
            <td className={cn(gtd, "text-center tabular-nums")}>
              {num}.{n + 1}
            </td>
            <td className={gtd}>
              <div>{i.title}</div>
              {i.details && <div className="text-[12px] text-muted">{i.details}</div>}
            </td>
            <td className={cn(gtd, "font-semibold")}>
              {i.executor ||
                lookupLabel(crews, i.crew) ||
                (i.assignee ? <UserName id={i.assignee} /> : "—")}
            </td>
            <td className={gtd}>{i.volume ? formatQty(i.volume, i.unit) : "—"}</td>
            <td className={cn(gtd, "text-right tabular-nums")}>{r ? daysOf(r) : "—"}</td>
            <td className={gtd}>{r ? r[0].format("DD.MM.YYYY") : "—"}</td>
            <td className={cn(gtd, "whitespace-nowrap", health === "late" && "font-bold text-bad")}>
              {r ? r[1].format("DD.MM.YYYY") : "—"}
            </td>
            <td className={gtd}>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 whitespace-nowrap",
                  i.status === "accepted"
                    ? "bg-ok-soft"
                    : i.status === "todo"
                      ? "bg-surface2"
                      : "bg-info-soft",
                )}
              >
                {st}
              </span>
            </td>
            {weeks.map((w, k) => {
              const on = r && !r[0].isAfter(w.add(6, "day")) && !r[1].isBefore(w);
              return (
                <td
                  key={w.valueOf()}
                  className={cn(
                    "min-w-[44px] border-r border-b border-line p-0",
                    on && cell[health],
                    k === nowWeek && "shadow-[inset_2px_0_0_#f0a020,inset_-2px_0_0_#f0a020]",
                  )}
                />
              );
            })}
          </tr>
        );
      })}
    </>
  );
}
