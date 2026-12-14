import type { ReactNode } from "react";
import type { RouteObject } from "react-router";
import {
  ClientView,
  MobChecklist,
  RemarksBoard,
  DesignStages,
  EstimateFiles,
  EstimateTotals,
  FinanceTotals,
  ProjectAccess,
  ProjectComments,
  ProjectGpr,
  ProjectHistory,
  ProjectMembers,
  ProjectOverview,
  ProjectPage,
  ProjectPassport,
  ProjectSchedule,
  ScopedBox,
  TrialChips,
  type ProjectTabDef,
} from "@/pages/projects";
import { ContractsTab, EstimateTab } from "@/pages/sales";
import { RequestsTab, SupplyListsTab } from "@/pages/supply";
import { MovesTab, StockBalanceTab } from "@/pages/warehouse";
import { DeploymentsTab } from "@/pages/teams";
import {
  ActsTab,
  ExpensesTab,
  PayKitsTab,
  PaymentsTab,
  RewardsTab,
  SnapshotsTab,
} from "@/pages/finance";
import { PlanItemsTab } from "@/pages/work-plan";
import { ChatThread } from "@/pages/chats";
import { blockerQueries } from "@/entities/site";
import { InlineCreate } from "@/widgets/dictionary";
import { blockerConfig } from "@/widgets/site-work";
import {
  BlockersTab,
  DesignTab,
  DocumentsTab,
  InputsTab,
  MaterialsTab,
  PtoTab,
  StagesTab,
  SystemsTab,
  TasksTab,
} from "@/pages/site-work";

const PV = "projects.view";

/** Вкладки карточки объекта в порядке бэкенда (projects/detail.html). */
const tabs: (ProjectTabDef & { element: ReactNode })[] = [
  { path: "", label: "Главное", element: <ProjectOverview /> },
  { path: "gpr", label: "График производственных работ", perm: PV, element: <ProjectGpr /> },
  {
    path: "contracts",
    label: "Договоры",
    perm: "sales.view",
    element: <ScopedBox title="Договоры объекта" render={(f) => <ContractsTab fixed={f} />} />,
  },
  {
    path: "estimate",
    label: "Смета",
    perm: "sales.view",
    element: (
      <>
        <EstimateTotals />
        <ScopedBox title="Базовый план" render={(f) => <EstimateTab fixed={f} />} />
        <EstimateFiles />
      </>
    ),
  },
  {
    path: "systems",
    label: "Системы",
    perm: PV,
    element: <ScopedBox title="Инженерные системы" render={(f) => <SystemsTab fixed={f} />} />,
  },
  { path: "schedule", label: "График задач", perm: PV, element: <ProjectSchedule /> },
  {
    path: "tasks",
    label: "Задачи",
    perm: PV,
    element: <ScopedBox title="Задачи" render={(f) => <TasksTab fixed={f} />} />,
  },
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
  {
    path: "materials",
    label: "Материалы",
    perm: "supply.view",
    element: <ScopedBox title="Материалы на объекте" render={(f) => <MaterialsTab fixed={f} />} />,
  },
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
  {
    path: "pto",
    label: "ПТО",
    perm: PV,
    element: <ScopedBox title="Реестр ПТО" render={(f) => <PtoTab fixed={f} />} />,
  },
  {
    path: "documents",
    label: "Документы",
    perm: PV,
    element: <ScopedBox title="Документы" render={(f) => <DocumentsTab fixed={f} />} />,
  },
  {
    path: "acts",
    label: "Акты",
    perm: "fin.docs",
    element: <ScopedBox title="Акты" render={(f) => <ActsTab fixed={f} />} />,
  },
  {
    path: "finance",
    label: "Финансы",
    perm: "fin.expenses",
    element: (
      <>
        <FinanceTotals />
        <ScopedBox title="Расходы" perm="fin.expenses" render={(f) => <ExpensesTab fixed={f} />} />
        <ScopedBox
          title="Оплаты от заказчика"
          perm="fin.payments"
          render={(f) => <PaymentsTab fixed={f} />}
        />
        <ScopedBox
          title="Платёжные комплекты"
          perm="fin.docs"
          render={(f) => <PayKitsTab fixed={f} />}
        />
        <ScopedBox
          title="Финансовые срезы"
          perm="fin.profit"
          render={(f) => <SnapshotsTab fixed={f} />}
        />
      </>
    ),
  },
  {
    path: "rewards",
    label: "Вознаграждения",
    perm: "fin.rewards",
    element: (
      <ScopedBox
        title="Вознаграждения"
        perm="fin.rewards"
        render={(f) => <RewardsTab fixed={f} />}
      />
    ),
  },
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
  { path: "comments", label: "Комментарии", perm: PV, element: <ProjectComments /> },
  { path: "history", label: "История", perm: PV, element: <ProjectHistory /> },
  { path: "passport", label: "Паспорт", perm: PV, element: <ProjectPassport /> },
  {
    path: "sections",
    label: "Разделы проектирования",
    perm: PV,
    element: (
      <>
        <ScopedBox title="Разделы проекта" render={(f) => <DesignTab fixed={f} />} />
        <ScopedBox title="Исходные данные" render={(f) => <InputsTab fixed={f} />} />
      </>
    ),
  },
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
  {
    path: "stages",
    label: "Этапы",
    perm: PV,
    element: <ScopedBox title="Этапы объекта" render={(f) => <StagesTab fixed={f} />} />,
  },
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
    element: (
      <>
        <ScopedBox title="Препятствия" render={(f) => <BlockersTab fixed={f} />} />
        <ScopedBox
          render={(f) => (
            <InlineCreate
              title="Записать препятствие"
              config={blockerConfig}
              queries={blockerQueries}
              fixed={f}
              only={["title", "system", "area", "need", "resp", "due"]}
            />
          )}
        />
      </>
    ),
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
