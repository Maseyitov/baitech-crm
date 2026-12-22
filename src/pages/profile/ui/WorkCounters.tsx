import dayjs from "dayjs";
import {
  ClipboardCheck,
  ClockAlert,
  Flag,
  OctagonX,
  PencilRuler,
  TrendingDown,
} from "lucide-react";
import { useDashboard } from "@/entities/dashboard";
import { planItemQueries } from "@/entities/plan";
import { projectQueries } from "@/entities/project";
import { designQueries, remarkQueries } from "@/entities/site";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Stat } from "./Stat";

const FINISHED = ["done", "archived"];

/** Рабочие счётчики, перенесённые с главной: отставания, препятствия, замечания, проверки. */
export function WorkCounters({ me }: { me: number }) {
  const { data: c } = useDashboard();
  const remarks = remarkQueries.useList({ status: "open", page_size: 1 });
  const review = planItemQueries.useList({ status: "review", page_size: 1 });
  const sections = designQueries.useList({ designer: me, page_size: 1 });
  const projects = projectQueries.useList({ ...LOOKUP_PAGE, ordering: "-updated_at" });
  const today = dayjs().format("YYYY-MM-DD");
  const overdue = projects.data?.results.filter(
    (p) => p.plan_end && p.plan_end < today && !FINISHED.includes(p.status),
  ).length;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      <Stat
        label="Работы отстают от графика"
        value={c?.late_plan_items}
        icon={TrendingDown}
        to="/tasks/plan"
        bad
      />
      <Stat
        label="Открытые препятствия"
        value={c?.open_blockers}
        icon={OctagonX}
        to="/tasks/blockers"
        bad
      />
      <Stat
        label="Открытые замечания"
        value={remarks.data?.count}
        icon={Flag}
        to="/remarks/list"
        bad
      />
      <Stat
        label="Объёмы на проверку"
        value={review.data?.count}
        icon={ClipboardCheck}
        to="/work-plan/items"
      />
      <Stat
        label="Мои разделы проекта"
        value={sections.data?.count}
        icon={PencilRuler}
        to="/design/sections"
      />
      <Stat label="Проекты просрочены" value={overdue} icon={ClockAlert} to="/projects" bad />
    </div>
  );
}
