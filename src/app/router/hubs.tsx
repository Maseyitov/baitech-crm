import type { ReactNode } from "react";
import type { RouteObject } from "react-router";
import { SectionTabs } from "@/widgets/section-tabs";
import { ActsTab, PayKitsTab } from "@/pages/finance";
import { ChecksTab, PlanEventsTab, PlanItemsTab } from "@/pages/work-plan";
import {
  BlockersTab,
  CommentsTab,
  DesignTab,
  DocumentsTab,
  InputsTab,
  MaterialsTab,
  MobilizationTab,
  ProjectEventsTab,
  PtoTab,
  RemarksTab,
  StagesTab,
  StateTab,
  SystemsTab,
  TasksTab,
} from "@/pages/site-work";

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
      { path: "list", label: "Задачи", perm: PV, element: <TasksTab /> },
      { path: "plan", label: "График работ", perm: PV, element: <PlanItemsTab /> },
      { path: "checks", label: "Испытания и проверки", perm: PV, element: <ChecksTab /> },
      { path: "blockers", label: "Препятствия", perm: PV, element: <BlockersTab /> },
      { path: "state", label: "Состояние работ", perm: PV, element: <StateTab /> },
      { path: "stages", label: "Этапы объектов", perm: PV, element: <StagesTab /> },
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
    base: "/design",
    title: "Проектирование и ПТО",
    noAccess: "Нет доступа к проектированию",
    tabs: [
      { path: "sections", label: "Разделы проекта", perm: PV, element: <DesignTab /> },
      { path: "pto", label: "ПТО", perm: PV, element: <PtoTab /> },
      { path: "inputs", label: "Исходные данные", perm: PV, element: <InputsTab /> },
    ],
  },
  {
    base: "/systems",
    title: "Инженерные системы",
    noAccess: "Нет доступа к системам",
    tabs: [{ path: "progress", label: "Готовность систем", perm: PV, element: <SystemsTab /> }],
  },
  {
    base: "/documents",
    title: "Документооборот",
    noAccess: "Нет доступа к документам",
    tabs: [{ path: "all", label: "Документы", perm: PV, element: <DocumentsTab /> }],
  },
  {
    base: "/acts",
    title: "Акты и АВР",
    noAccess: "Нет доступа к актам",
    tabs: [
      { path: "list", label: "Акты", perm: "fin.docs", element: <ActsTab /> },
      { path: "pay-kits", label: "Платёжные комплекты", perm: "fin.docs", element: <PayKitsTab /> },
    ],
  },
  {
    base: "/remarks",
    title: "Комментарии и замечания",
    noAccess: "Нет доступа к замечаниям",
    tabs: [
      { path: "list", label: "Замечания", perm: PV, element: <RemarksTab /> },
      { path: "comments", label: "Комментарии", perm: PV, element: <CommentsTab /> },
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
