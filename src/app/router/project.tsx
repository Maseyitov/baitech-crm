import type { ReactNode } from "react";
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
  ProjectMembers,
  ProjectOverview,
  ProjectPage,
  ProjectPassport,
  ProjectSchedule,
  ScopedBox,
  TrialChips,
  type ProjectTabDef,
} from "@/pages/projects";
import {
  ActsBoard,
  ContractsBoard,
  EstimateBoard,
  FinanceBoard,
  RewardsBoard,
} from "./project-tabs";
import { RequestsTab, SupplyListsTab } from "@/pages/supply";
import { MovesTab, StockBalanceTab } from "@/pages/warehouse";
import { DeploymentsTab } from "@/pages/teams";
import { PlanItemsTab } from "@/pages/work-plan";
import { ChatThread } from "@/pages/chats";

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
  {
    path: "supply",
    label: "Снабжение",
    perm: "supply.view",
    element: (
      <>
        <ScopedBox title="Списки материалов" render={(f) => <SupplyListsTab fixed={f} />} />
        <ScopedBox title="Заявки" render={(f) => <RequestsTab fixed={f} />} />
      </>
    ),
  },
  {
    path: "warehouse",
    label: "Склад",
    perm: "supply.view",
    element: (
      <>
        <ScopedBox
          title="Остатки на объекте"
          render={(f) => <StockBalanceTab project={f.project} />}
        />
        <ScopedBox title="Движение товара" render={(f) => <MovesTab fixed={f} />} />
      </>
    ),
  },
  { path: "materials", label: "Материалы", perm: "supply.view", element: <MaterialsBoard /> },
  {
    path: "team",
    label: "Команда и бригады",
    perm: PV,
    element: (
      <>
        <ProjectMembers />
        <ScopedBox title="Бригады" render={(f) => <DeploymentsTab fixed={f} />} />
      </>
    ),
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
  {
    path: "chat",
    label: "Чат",
    perm: PV,
    element: (
      <ScopedBox
        title="Чат проекта"
        render={(f) => (
          <div className="-mx-4 -mb-4 h-[65vh] border-t border-line">
            <ChatThread code={`obj:${f.project}`} />
          </div>
        )}
      />
    ),
  },
  { path: "comments", label: "Комментарии", perm: PV, element: <CommentsBoard /> },
  { path: "history", label: "История", perm: PV, element: <HistoryBoard /> },
  { path: "passport", label: "Паспорт", perm: PV, element: <ProjectPassport /> },
  { path: "sections", label: "Разделы проектирования", perm: PV, element: <SectionsBoard /> },
  {
    path: "plan",
    label: "План работ",
    perm: PV,
    element: <ScopedBox title="План работ" render={(f) => <PlanItemsTab fixed={f} />} />,
  },
  {
    path: "trials",
    label: "Испытания",
    perm: PV,
    element: (
      <>
        <TrialChips />
        <ScopedBox title="Работы на приёмку" render={(f) => <PlanItemsTab fixed={f} />} />
      </>
    ),
  },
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
  element: <ProjectPage tabs={tabs.map(({ path, label, perm }) => ({ path, label, perm }))} />,
  children: tabs.map((t) =>
    t.path ? { path: t.path, element: t.element } : { index: true, element: t.element },
  ),
};
