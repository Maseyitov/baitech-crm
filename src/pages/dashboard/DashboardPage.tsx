import {
  AlarmClock,
  Building2,
  ClipboardCheck,
  ClockAlert,
  Flag,
  ListChecks,
  OctagonX,
  PencilRuler,
  TrendingDown,
} from "lucide-react";
import { getErrorMessage } from "@/shared/api";
import { Button, Card } from "@/shared/ui";
import { useDashboardData } from "./model/useDashboardData";
import { ActivityRow } from "./ui/Activity";
import { AttentionRow } from "./ui/Attention";
import { Hero } from "./ui/Hero";
import { Kpis, type Kpi } from "./ui/Kpis";
import { Objects } from "./ui/Objects";

/** Главная — как дашборд бэкенда: шапка с кольцами, плитки, активность, объекты, внимание. */
export function DashboardPage() {
  const d = useDashboardData();
  const c = d.counters.data;
  // Как на бэке: ФИО идёт «Фамилия Имя Отчество» — обращаемся по имени (второе слово).
  const words = d.me?.full_name.trim().split(/\s+/) ?? [];
  const name = words[1] ?? words[0] ?? "";

  const kpis: Kpi[] = [
    { label: "Активные объекты", value: c?.projects_in_work, icon: Building2, to: "/projects" },
    { label: "Мои задачи", value: c?.my_open_tasks, icon: ListChecks, to: "/tasks/list" },
    {
      label: "Просроченные задачи",
      value: c?.my_late_tasks,
      icon: AlarmClock,
      to: "/tasks/list",
      alert: true,
    },
    {
      label: "Работы отстают от графика",
      value: c?.late_plan_items,
      icon: TrendingDown,
      to: "/tasks/plan",
      alert: true,
    },
    {
      label: "Открытые препятствия",
      value: c?.open_blockers,
      icon: OctagonX,
      to: "/tasks/blockers",
      alert: true,
    },
    ...(d.pv
      ? [
          {
            label: "Открытые замечания",
            value: d.remarksOpen,
            icon: Flag,
            to: "/remarks/list",
            alert: true,
          },
          {
            label: "Объёмы на проверку",
            value: d.review ? d.reviewCount : undefined,
            icon: ClipboardCheck,
            to: "/work-plan/items",
          },
          {
            label: "Мои разделы проекта",
            value: d.mySections,
            icon: PencilRuler,
            to: "/design/sections",
          },
          {
            label: "Проекты просрочены",
            value: d.active.length || d.overdue ? d.overdue : 0,
            icon: ClockAlert,
            to: "/projects",
            alert: true,
          },
        ]
      : []),
  ];

  return (
    <div className="flex max-w-[1280px] flex-col gap-4.5">
      <Hero
        name={name}
        inWork={c?.projects_in_work ?? d.active.length}
        rework={d.reworkCount}
        review={d.reviewCount}
        rings={d.rings}
      />
      {d.counters.isError ? (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-bad">
            {getErrorMessage(d.counters.error, "Не удалось загрузить сводку")}
          </p>
          <Button size="sm" onClick={() => d.counters.refetch()}>
            Повторить
          </Button>
        </Card>
      ) : (
        <Kpis items={kpis} />
      )}
      {d.pv && (
        <>
          <ActivityRow me={d.me?.id} />
          <Objects items={d.shown} summaryOf={d.summaryOf} />
          <AttentionRow review={d.review} />
        </>
      )}
    </div>
  );
}
