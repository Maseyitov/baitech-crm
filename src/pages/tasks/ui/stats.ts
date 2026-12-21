import type { PlanItem } from "@/entities/plan";

export interface GprStats {
  count: number;
  start: string | null;
  end: string | null;
  percent: number;
  inProgress: number;
  done: number;
  late: number;
}

const today = () => new Date().toISOString().slice(0, 10);

/** Сводка графика по объекту, как у бэкенда в «График производственных работ». */
export function gprStats(items: PlanItem[], now = today()): GprStats {
  let start: string | null = null;
  let end: string | null = null;
  let sum = 0;
  let inProgress = 0;
  let done = 0;
  let late = 0;
  for (const i of items) {
    if (i.start_date && (!start || i.start_date < start)) start = i.start_date;
    if (i.due_date && (!end || i.due_date > end)) end = i.due_date;
    const vol = Number(i.volume ?? 0);
    const accepted = i.status === "accepted";
    sum += accepted ? 1 : vol > 0 ? Math.min(1, Number(i.checked ?? 0) / vol) : 0;
    if (accepted) done++;
    else if (i.status !== "todo" || Number(i.claimed ?? 0) > 0) inProgress++;
    if (!accepted && i.due_date && i.due_date < now) late++;
  }
  return {
    count: items.length,
    start,
    end,
    percent: items.length ? Math.round((sum / items.length) * 100) : 0,
    inProgress,
    done,
    late,
  };
}
