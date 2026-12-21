import { useQueries } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useDashboard } from "@/entities/dashboard";
import { projectApi, projectKeys, projectQueries, type Project } from "@/entities/project";
import { planItemQueries } from "@/entities/plan";
import { useMe, hasPermission } from "@/entities/session";
import { designQueries, remarkQueries } from "@/entities/site";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";

const ACTIVE = ["preparation", "in_work", "handover"];
const FINISHED = ["done", "archived"];

/** Все данные главной: счётчики сервера, объекты, их сводки и объёмы на проверке. */
export function useDashboardData() {
  const { data: me } = useMe();
  const pv = hasPermission(me, "projects.view");
  const counters = useDashboard();
  const projects = projectQueries.useList(
    { ...LOOKUP_PAGE, ordering: "-updated_at" },
    {
      enabled: pv,
    },
  );
  const review = planItemQueries.useList(
    { status: "review", ordering: "-status_changed_at", page_size: 5 },
    { enabled: pv },
  );
  const rework = planItemQueries.useList({ status: "rework", page_size: 1 }, { enabled: pv });
  const allPlan = planItemQueries.useList({ page_size: 1 }, { enabled: pv });
  const remarks = remarkQueries.useList({ status: "open", page_size: 1 }, { enabled: pv });
  const mySections = designQueries.useList(
    { designer: me?.id, page_size: 1 },
    { enabled: pv && !!me },
  );

  const list: Project[] = projects.data?.results ?? [];
  const active = list.filter((p) => ACTIVE.includes(p.status));
  const today = dayjs().format("YYYY-MM-DD");
  const overdue = list.filter(
    (p) => p.plan_end && p.plan_end < today && !FINISHED.includes(p.status),
  ).length;

  const shown = active.slice(0, 9);
  const summaries = useQueries({
    queries: shown.map((p) => ({
      queryKey: projectKeys.summary(p.id),
      queryFn: () => projectApi.summary(p.id),
    })),
  });
  const summaryOf = (id: number) => summaries[shown.findIndex((p) => p.id === id)]?.data;
  const ready = summaries
    .map((s) => s.data?.readiness?.v)
    .filter((v): v is number => typeof v === "number");
  const avgReady = ready.length ? Math.round(ready.reduce((a, b) => a + b, 0) / ready.length) : 0;

  const c = counters.data;
  const planTotal = allPlan.data?.count ?? 0;
  const late = c?.late_plan_items ?? 0;
  const open = c?.my_open_tasks ?? 0;

  // Пока счётчики грузятся, плитки показываются с прочерком — иначе они появляются по одной
  // и сдвигают страницу вниз (особенно заметно на телефоне).
  const kpiLoading =
    counters.isLoading || remarks.isLoading || review.isLoading || mySections.isLoading;

  return {
    me,
    pv,
    kpiLoading,
    counters,
    active,
    shown,
    summaryOf,
    overdue,
    review: review.data,
    reviewCount: review.data?.count ?? 0,
    reworkCount: rework.data?.count ?? 0,
    remarksOpen: remarks.data?.count,
    mySections: mySections.data?.count,
    // null — посчитать нельзя (не загрузилось или нет прав): кольцо покажет прочерк, а не 0% / 100%.
    rings: {
      onSchedule:
        !c || !allPlan.isSuccess
          ? null
          : planTotal
            ? Math.round(((planTotal - late) / planTotal) * 100)
            : 0,
      tasksOnTime: !c
        ? null
        : open
          ? Math.round(((open - (c.my_late_tasks ?? 0)) / open) * 100)
          : 100,
      avgReady: projects.isSuccess && summaries.every((s) => !s.isError) ? avgReady : null,
    },
    unknown: counters.isError || !c,
  };
}
