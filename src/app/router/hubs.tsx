import type { ReactNode } from "react";
import type { RouteObject } from "react-router";
import { SectionTabs } from "@/widgets/section-tabs";
import { AllBlockers, Calendar, MyTasks, Workplan } from "@/pages/tasks";
import { PlanEventsTab } from "@/pages/work-plan";
import { MaterialsTab, MobilizationTab, ProjectEventsTab } from "@/pages/site-work";

interface HubTab {
  path: string;
  label: string;
  perm: string;
  element: ReactNode;
}
interface Hub {
  base: string;
  title: string;
  noAccess: string;
  tabs: HubTab[];
}

const PV = "projects.view";

/** Разделы меню, собранные из готовых вкладок, как хабы на бэкенде (ops/_hub_*.html). */
const hubs: Hub[] = [
  {
    base: "/tasks",
    title: "Задачи и графики",
    noAccess: "Нет доступа к задачам",
    tabs: [
      { path: "list", label: "Задачи", perm: PV, element: <MyTasks /> },
      { path: "plan", label: "График производственных работ", perm: PV, element: <Workplan /> },
      { path: "calendar", label: "Календарь", perm: PV, element: <Calendar /> },
      { path: "blockers", label: "Препятствия", perm: PV, element: <AllBlockers /> },
    ],
  },
  {
    base: "/activity",
    title: "Лента активности",
    noAccess: "Нет доступа к ленте",
    tabs: [
      { path: "events", label: "События объектов", perm: PV, element: <ProjectEventsTab /> },
      { path: "marks", label: "Отметки исполнителей", perm: PV, element: <PlanEventsTab /> },
    ],
  },

  {
    base: "/mobilization",
    title: "Выход на объект",
    noAccess: "Нет доступа к выходу на объект",
    tabs: [
      { path: "checklist", label: "Чек-лист выхода", perm: PV, element: <MobilizationTab /> },
      {
        path: "materials",
        label: "Списание материалов",
        perm: "supply.view",
        element: <MaterialsTab />,
      },
    ],
  },
];

export const hubRoutes: RouteObject[] = hubs.map((h) => ({
  path: h.base,
  handle: { title: h.title },
  element: (
    <SectionTabs
      base={h.base}
      noAccess={h.noAccess}
      tabs={h.tabs.map((t) => ({ to: `${h.base}/${t.path}`, label: t.label, perm: t.perm }))}
    />
  ),
  children: h.tabs.map((t) => ({ path: t.path, element: t.element })),
}));
