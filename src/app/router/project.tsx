import type { ReactNode } from "react";
import { ValidId } from "./ValidId";
import type { RouteObject } from "react-router";
import {
  BlockersBoard,
  ClientView,
  MobChecklist,
  RemarksBoard,
  DesignStages,
  ProjectAccess,
  CommentsBoard,
  DocumentsBoard,
  HistoryBoard,
  MaterialsBoard,
  PtoBoard,
  SectionsBoard,
  StagesBoard,
  SystemsBoard,
  TasksBoard,
  ProjectGpr,
  ProjectOverview,
  ProjectPage,
  PassportBoard,
  ProjectSchedule,
  PlanBoard,
  TrialsBoard,
  TeamBoard,
  type ProjectTabDef,
} from "@/pages/projects";
import {
  ActsBoard,
  ChatBoard,
  SupplyBoard,
  WarehouseBoard,
  ContractsBoard,
  EstimateBoard,
  FinanceBoard,
  RewardsBoard,
} from "./project-tabs";

const PV = "projects.view";

/** Вкладки карточки объекта в порядке бэкенда (projects/detail.html). */
const tabs: (ProjectTabDef & { element: ReactNode })[] = [
  { path: "", label: "Главное", element: <ProjectOverview /> },
  { path: "gpr", label: "График производственных работ", perm: PV, element: <ProjectGpr /> },
  { path: "contracts", label: "Договоры", perm: "sales.view", element: <ContractsBoard /> },
  { path: "estimate", label: "Смета", perm: "sales.view", element: <EstimateBoard /> },
  { path: "systems", label: "Системы", perm: PV, element: <SystemsBoard /> },
  { path: "schedule", label: "График задач", perm: PV, element: <ProjectSchedule /> },
  { path: "tasks", label: "Задачи", perm: PV, element: <TasksBoard /> },
  { path: "supply", label: "Снабжение", perm: "supply.view", element: <SupplyBoard /> },
  { path: "warehouse", label: "Склад", perm: "supply.view", element: <WarehouseBoard /> },
  { path: "materials", label: "Материалы", perm: "supply.view", element: <MaterialsBoard /> },
  {
    path: "team",
    label: "Команда и бригады",
    perm: PV,
    element: <TeamBoard />,
  },
  {
    path: "design",
    label: "Проектирование",
    perm: PV,
    element: <DesignStages />,
  },
  { path: "pto", label: "ПТО", perm: PV, element: <PtoBoard /> },
  { path: "documents", label: "Документы", perm: PV, element: <DocumentsBoard /> },
  { path: "acts", label: "Акты", perm: "fin.docs", element: <ActsBoard /> },
  { path: "finance", label: "Финансы", perm: "fin.expenses", element: <FinanceBoard /> },
  { path: "rewards", label: "Вознаграждения", perm: "fin.rewards", element: <RewardsBoard /> },
  { path: "client", label: "Кабинет заказчика", perm: PV, element: <ClientView /> },
  { path: "comments", label: "Комментарии", perm: PV, element: <CommentsBoard /> },
  { path: "history", label: "История", perm: PV, element: <HistoryBoard /> },
  { path: "passport", label: "Паспорт", perm: PV, element: <PassportBoard /> },
  { path: "sections", label: "Разделы проектирования", perm: PV, element: <SectionsBoard /> },
  { path: "plan", label: "План работ", perm: PV, element: <PlanBoard /> },
  { path: "trials", label: "Испытания", perm: PV, element: <TrialsBoard /> },
  { path: "stages", label: "Этапы", perm: PV, element: <StagesBoard /> },
  {
    path: "mobilization",
    label: "Выход на объект",
    perm: PV,
    element: <MobChecklist />,
  },
  {
    path: "remarks",
    label: "Замечания",
    perm: PV,
    element: <RemarksBoard />,
  },
  {
    path: "blockers",
    label: "Препятствия",
    perm: PV,
    element: <BlockersBoard />,
  },
  { path: "access", label: "Доступ", perm: "access.manage", element: <ProjectAccess /> },
];

/** /projects/:id и его вкладки: /projects/:id/gpr, /projects/:id/contracts, … */
export const projectRoute: RouteObject = {
  path: "/projects/:id",
  handle: { title: "Объект" },
  element: (
    <ValidId>
      <ProjectPage tabs={tabs.map(({ path, label, perm }) => ({ path, label, perm }))} />
    </ValidId>
  ),
  children: [
    ...tabs.map((t) =>
      t.path ? { path: t.path, element: t.element } : { index: true, element: t.element },
    ),
    // Чат объекта открывается только из раздела «Чаты»; старые ссылки перенаправляем туда.
    { path: "chat", element: <ChatBoard /> },
  ],
};
