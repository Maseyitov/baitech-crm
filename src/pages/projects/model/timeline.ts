import dayjs, { type Dayjs } from "dayjs";
import type { PlanItem } from "@/entities/plan";

/** Начало и конец работы: если задана одна дата — работа в один день. */
export const itemRange = (i: PlanItem): [Dayjs, Dayjs] | null => {
  const a = i.start_date ?? i.due_date;
  const b = i.due_date ?? i.start_date;
  if (!a || !b) return null;
  const s = dayjs(a);
  const e = dayjs(b);
  return e.isBefore(s) ? [e, s] : [s, e];
};

/** Длительность в днях, включая оба конца. */
export const daysOf = (r: [Dayjs, Dayjs]) => r[1].diff(r[0], "day") + 1;

/** Понедельник недели. */
const monday = (d: Dayjs) => d.subtract((d.day() + 6) % 7, "day").startOf("day");

/** Шкала по неделям, покрывающая все работы (и сегодня, если близко). */
export function weekScale(items: PlanItem[]) {
  const ranges = items.map(itemRange).filter((r): r is [Dayjs, Dayjs] => !!r);
  if (!ranges.length) return null;
  let from = ranges.reduce((m, r) => (r[0].isBefore(m) ? r[0] : m), ranges[0][0]);
  let to = ranges.reduce((m, r) => (r[1].isAfter(m) ? r[1] : m), ranges[0][1]);
  from = monday(from);
  to = monday(to).add(6, "day");
  const weeks: Dayjs[] = [];
  for (let w = from; !w.isAfter(to); w = w.add(7, "day")) weeks.push(w);
  const days = to.diff(from, "day") + 1;
  /** Доля шкалы (0..1) для даты. */
  const at = (d: Dayjs) => Math.min(1, Math.max(0, d.startOf("day").diff(from, "day") / days));
  return { from, to, weeks, days, at };
}

export type Health = "done" | "late" | "plan";

/** Принято — зелёный, срок прошёл без приёмки — красный, иначе план. */
export const healthOf = (i: PlanItem, today = dayjs()): Health => {
  if (i.status === "accepted") return "done";
  const r = itemRange(i);
  return r && r[1].isBefore(today, "day") ? "late" : "plan";
};

/** Доля выполненного объёма (0..1). */
export const doneShare = (i: PlanItem) => {
  if (i.status === "accepted") return 1;
  const v = Number(i.volume);
  return v > 0 ? Math.min(1, Number(i.closed) / v) : 0;
};

/** Группы по этапу в порядке появления. */
export function byStage(items: PlanItem[]) {
  const groups = new Map<string, PlanItem[]>();
  for (const i of items) {
    const k = i.stage?.trim() || "Без этапа";
    groups.set(k, [...(groups.get(k) ?? []), i]);
  }
  return [...groups];
}

/** CSV для Excel: точка с запятой и BOM, чтобы кириллица открылась сразу. */
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => {
    const s = String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const text = "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
