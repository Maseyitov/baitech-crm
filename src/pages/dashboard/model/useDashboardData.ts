import { useQueries } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useDashboard } from "@/entities/dashboard";
import { actQueries, useFinanceSummaries } from "@/entities/finance";
import { projectApi, projectKeys, projectQueries, type Project } from "@/entities/project";
import { hasAnyPermission, hasPermission, useMe } from "@/entities/session";
import { blockerQueries } from "@/entities/site";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { num } from "./money";

const ACTIVE = ["preparation", "in_work", "handover"];
const NOT_SIGNED = ["draft", "prepared", "sent"];

export type Health = "late" | "attention" | "ok";

export interface ObjectRow {
  p: Project;
  health: Health;
  /** На сколько дней просрочен плановый срок сдачи. */
  lateDays: number;
  blockers: number;
  ready: number | null | undefined;
}

/** Данные главной: объекты и их состояние, карточки, деньги по объектам. */
export function useDashboardData() {
  const { data: me } = useMe();
  const pv = hasPermission(me, "projects.view");
  const finSum = hasAnyPermission(me, ["fin.budget", "fin.profit"]);
  const canActs = hasPermission(me, "fin.docs");
  const counters = useDashboard();
  const projects = projectQueries.useList(
    { ...LOOKUP_PAGE, ordering: "-updated_at" },
    { enabled: pv },
  );
  const blockers = blockerQueries.useList({ ...LOOKUP_PAGE, status: "open" }, { enabled: pv });
  const acts = actQueries.useList({ ...LOOKUP_PAGE }, { enabled: canActs });

  const list: Project[] = projects.data?.results ?? [];
  const active = list.filter((p) => ACTIVE.includes(p.status));
  const year = String(dayjs().year());
  const doneThisYear = list.filter(
    (p) => p.status === "done" && (p.fact_end ?? p.updated_at ?? "").startsWith(year),
  ).length;

  const summaries = useQueries({
    queries: active.map((p) => ({
      queryKey: projectKeys.summary(p.id),
      queryFn: () => projectApi.summary(p.id),
    })),
  });
  const fin = useFinanceSummaries(finSum ? active.map((p) => p.id) : []);

  const blockersBy = new Map<number, number>();
  for (const b of blockers.data?.results ?? [])
    blockersBy.set(b.project, (blockersBy.get(b.project) ?? 0) + 1);

  const today = dayjs().startOf("day");
  const rows: ObjectRow[] = active.map((p, i) => {
    const lateDays = p.plan_end ? Math.max(0, today.diff(dayjs(p.plan_end), "day")) : 0;
    const bl = blockersBy.get(p.id) ?? 0;
    return {
      p,
      lateDays,
      blockers: bl,
      health: lateDays > 0 ? "late" : bl > 0 ? "attention" : "ok",
      ready: summaries[i]?.data?.readiness?.v,
    };
  });
  const order: Record<Health, number> = { late: 0, attention: 1, ok: 2 };
  rows.sort((a, b) => order[a.health] - order[b.health] || b.lateDays - a.lateDays);

  const ready = rows.map((r) => r.ready).filter((v): v is number => typeof v === "number");
  const avgReady =
    projects.isSuccess && summaries.every((s) => !s.isError) && ready.length
      ? Math.round(ready.reduce((a, b) => a + b, 0) / ready.length)
      : null;

  const unsigned = (acts.data?.results ?? []).filter((a) => NOT_SIGNED.includes(a.status));
  const finKnown = finSum && projects.isSuccess && fin.every((s) => s.isSuccess);
  const finRows = active.map((p, i) => ({ p, s: fin[i]?.data }));
  const debtors = finRows.filter((r) => num(r.s?.receivable) > 0);
  const margins = finRows
    .filter((r) => r.s?.margin != null && num(r.s.revenue) > 0)
    .map((r) => ({ p: r.p, m: num(r.s!.margin) }))
    .sort((a, b) => b.m - a.m);

  return {
    me,
    pv,
    counters,
    projects,
    rows,
    lateCount: rows.filter((r) => r.health === "late").length,
    problemCount: rows.filter((r) => r.health !== "ok").length,
    avgReady,
    doneThisYear: projects.isSuccess ? doneThisYear : undefined,
    acts: canActs
      ? acts.data
        ? {
            count: unsigned.length,
            sum: unsigned.reduce((a, x) => a + num(x.amount), 0),
          }
        : null
      : undefined,
    debt: finSum
      ? finKnown
        ? { sum: debtors.reduce((a, r) => a + num(r.s?.receivable), 0), objects: debtors.length }
        : null
      : undefined,
    margins: finKnown && margins.length > 1 ? margins : [],
  };
}
