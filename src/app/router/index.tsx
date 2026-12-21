import { lazyPage } from "./lazyPage";
import { createBrowserRouter, Navigate } from "react-router";
import { PageError } from "./PageError";
import { RequireAuth } from "./RequireAuth";
import { ValidId } from "./ValidId";
import { GuestOnly } from "./GuestOnly";
import { AppLayout } from "@/widgets/app-layout";
import { LoginPage } from "@/pages/login";
import { ChatsPage } from "@/pages/chats";
import { FinanceOverview, ProfitPage, RewardsPage } from "@/pages/finance";
import {
  ClientPage,
  ClientsTab,
  ContractsTab,
  EstimateTab,
  FunnelTab,
  LeadsTab,
  OffersTab,
  SalesPage,
} from "@/pages/sales";
import { DeliveriesTab, PurchasesTab, RequestsTab, SupplyIndex, SupplyPage } from "@/pages/supply";
import { ChecksTab, PlanEventsTab, PlanItemsTab, WorkPlanPage } from "@/pages/work-plan";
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
  SiteWorkPage,
  StagesTab,
  StateTab,
  SystemsTab,
  TasksTab,
} from "@/pages/site-work";
import { NewProjectPage, ProjectsPage } from "@/pages/projects";
import { NotFoundPage } from "@/pages/not-found";
import { sections } from "@/shared/config/sections";
import { hubRoutes } from "./hubs";
import { projectRoute } from "./project";
import { PickProjectPage } from "@/pages/pick";

// Разделы, которые не нужны при первом входе, грузятся при открытии отдельными файлами.
const DashboardPage = lazyPage(() => import("@/pages/dashboard"), "DashboardPage");
const ProfilePage = lazyPage(() => import("@/pages/profile"), "ProfilePage");
const EmployeeCreatePage = lazyPage(() => import("@/pages/employees"), "EmployeeCreatePage");
const EmployeePage = lazyPage(() => import("@/pages/employees"), "EmployeePage");
const EmployeesPage = lazyPage(() => import("@/pages/employees"), "EmployeesPage");
const AuditTab = lazyPage(() => import("@/pages/references"), "AuditTab");
const EmployeeTypesPage = lazyPage(() => import("@/pages/references"), "EmployeeTypesPage");
const RatesPage = lazyPage(() => import("@/pages/references"), "RatesPage");
const SystemTypesPage = lazyPage(() => import("@/pages/references"), "SystemTypesPage");
const CatalogPage = lazyPage(() => import("@/pages/catalog"), "CatalogPage");
const ImportPage = lazyPage(() => import("@/pages/catalog"), "ImportPage");
const ProductFormPage = lazyPage(() => import("@/pages/catalog"), "ProductFormPage");
const ProductPage = lazyPage(() => import("@/pages/catalog"), "ProductPage");
const AssetsPage = lazyPage(() => import("@/pages/warehouse"), "AssetsPage");
const BalancePage = lazyPage(() => import("@/pages/warehouse"), "BalancePage");
const MovesPage = lazyPage(() => import("@/pages/warehouse"), "MovesPage");
const RequestsPage = lazyPage(() => import("@/pages/warehouse"), "RequestsPage");
const WarehousesPage = lazyPage(() => import("@/pages/warehouse"), "WarehousesPage");
const CrewAct = lazyPage(() => import("@/pages/teams"), "CrewAct");
const CrewReport = lazyPage(() => import("@/pages/teams"), "CrewReport");
const TeamsPage = lazyPage(() => import("@/pages/teams"), "TeamsPage");
const HelpPage = lazyPage(() => import("@/pages/help"), "HelpPage");
const ActsPage = lazyPage(() => import("@/pages/ops"), "ActsPage");
const DesignPage = lazyPage(() => import("@/pages/ops"), "DesignPage");
const DocumentsPage = lazyPage(() => import("@/pages/ops"), "DocumentsPage");
const RemarksPage = lazyPage(() => import("@/pages/ops"), "RemarksPage");

const pages: Record<string, React.ReactNode> = {
  "/projects": <ProjectsPage />,
  "/dashboard": <DashboardPage />,
  "/chats": <ChatsPage />,
  "/employees": <EmployeesPage />,
  "/catalog": <CatalogPage />,
  "/help": <HelpPage />,
  "/audit": <AuditTab />,
};

const titleOf = (path: string) => sections.find((s) => s.path === path)?.title ?? "";

export const router = createBrowserRouter([
  { element: <GuestOnly />, children: [{ path: "/login", element: <LoginPage /> }] },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            errorElement: <PageError />,
            children: [
              { index: true, element: <Navigate to="/dashboard" replace /> },
              {
                path: "/references",
                children: [
                  { index: true, element: <Navigate to="/references/rates" replace /> },
                  { path: "rates", handle: { title: "Расценки" }, element: <RatesPage /> },
                  {
                    path: "system-types",
                    handle: { title: "Каталог систем" },
                    element: <SystemTypesPage />,
                  },
                  {
                    path: "employee-types",
                    handle: { title: "Типы сотрудников" },
                    element: <EmployeeTypesPage />,
                  },
                  { path: "audit", element: <Navigate to="/audit" replace /> },
                ],
              },
              {
                path: "/finance",
                handle: { title: "Финансы" },
                // Как у бэкенда: «Финансы», «Вознаграждения» и «Прибыль» — отдельные страницы
                // без вкладок; расходы и оплаты ведутся на странице объекта.
                children: [
                  { index: true, element: <FinanceOverview /> },
                  { path: "rewards", element: <RewardsPage /> },
                  { path: "snapshots", element: <ProfitPage /> },
                  { path: "overview", element: <Navigate to="/finance" replace /> },
                  { path: "expenses", element: <Navigate to="/finance" replace /> },
                  { path: "payments", element: <Navigate to="/finance" replace /> },
                  { path: "acts", element: <Navigate to="/acts/list" replace /> },
                  { path: "pay-kits", element: <Navigate to="/acts/pay-kits" replace /> },
                ],
              },
              {
                path: "/sales",
                handle: { title: "Продажи" },
                element: <SalesPage />,
                children: [
                  { path: "funnel", element: <FunnelTab /> },
                  { path: "leads", element: <LeadsTab /> },
                  { path: "clients", element: <ClientsTab /> },
                  {
                    path: "clients/:id",
                    handle: { title: "Клиент" },
                    element: (
                      <ValidId>
                        <ClientPage />
                      </ValidId>
                    ),
                  },
                  { path: "offers", element: <OffersTab /> },
                  { path: "contracts", element: <ContractsTab /> },
                  { path: "estimate", element: <EstimateTab /> },
                ],
              },
              {
                path: "/warehouse",
                children: [
                  { index: true, element: <Navigate to="/warehouse/balance" replace /> },
                  { path: "balance", handle: { title: "Склад" }, element: <BalancePage /> },
                  { path: "moves", handle: { title: "Склад" }, element: <MovesPage /> },
                  { path: "warehouses", handle: { title: "Склад" }, element: <WarehousesPage /> },
                  { path: "requests", handle: { title: "Склад" }, element: <RequestsPage /> },
                  {
                    path: "assets",
                    handle: { title: "Инструмент и техника" },
                    element: <AssetsPage />,
                  },
                  {
                    path: "trips",
                    element: <Navigate to="/warehouse/assets?kind=vehicle" replace />,
                  },
                ],
              },
              { path: "/design", element: <Navigate to="/design/board" replace /> },
              {
                path: "/design/:tab",
                handle: { title: "Проектирование и ПТО" },
                element: <DesignPage />,
              },
              {
                path: "/systems/*",
                handle: { title: "Инженерные системы" },
                element: <SystemTypesPage />,
              },
              {
                path: "/documents/*",
                handle: { title: "Документооборот" },
                element: <DocumentsPage />,
              },
              { path: "/acts", element: <Navigate to="/acts/list" replace /> },
              { path: "/acts/:tab", handle: { title: "Акты и АВР" }, element: <ActsPage /> },
              {
                path: "/remarks/*",
                handle: { title: "Комментарии и замечания" },
                element: <RemarksPage />,
              },
              {
                path: "/supply",
                handle: { title: "Снабжение" },
                element: <SupplyPage />,
                children: [
                  { index: true, element: <SupplyIndex /> },
                  { path: "requests", element: <RequestsTab /> },
                  { path: "purchases", element: <PurchasesTab /> },
                  { path: "deliveries", element: <DeliveriesTab /> },
                  { path: "lists", element: <SupplyIndex /> },
                ],
              },
              {
                path: "/teams",
                handle: { title: "Команда и бригады" },
                children: [
                  { index: true, element: <TeamsPage /> },
                  {
                    path: "crews/:id",
                    handle: { title: "Объёмы и расчёты" },
                    element: (
                      <ValidId>
                        <CrewReport />
                      </ValidId>
                    ),
                  },
                  {
                    path: "crews/:id/act",
                    handle: { title: "Акт закрытия работ" },
                    element: (
                      <ValidId>
                        <CrewAct />
                      </ValidId>
                    ),
                  },
                  { path: "crews", element: <Navigate to="/teams" replace /> },
                  { path: "deployments", element: <Navigate to="/teams" replace /> },
                  { path: "payments", element: <Navigate to="/teams" replace /> },
                ],
              },
              {
                path: "/work-plan",
                handle: { title: "План работ и испытания" },
                element: <WorkPlanPage />,
                children: [
                  { path: "items", element: <PlanItemsTab /> },
                  { path: "checks", element: <ChecksTab /> },
                  { path: "events", element: <PlanEventsTab /> },
                ],
              },
              {
                path: "/site-work",
                handle: { title: "Работа на объекте" },
                element: <SiteWorkPage />,
                children: [
                  { path: "tasks", element: <TasksTab /> },
                  { path: "blockers", element: <BlockersTab /> },
                  { path: "state", element: <StateTab /> },
                  { path: "stages", element: <StagesTab /> },
                  { path: "inputs", element: <InputsTab /> },
                  { path: "mobilization", element: <MobilizationTab /> },
                  { path: "design", element: <DesignTab /> },
                  { path: "remarks", element: <RemarksTab /> },
                  { path: "documents", element: <DocumentsTab /> },
                  { path: "pto", element: <PtoTab /> },
                  { path: "systems", element: <SystemsTab /> },
                  { path: "materials", element: <MaterialsTab /> },
                  { path: "comments", element: <CommentsTab /> },
                  { path: "events", element: <ProjectEventsTab /> },
                ],
              },
              ...Object.entries(pages).map(([path, element]) => ({
                path,
                handle: { title: titleOf(path) },
                element,
              })),
              ...hubRoutes,
              {
                path: "/employees/new",
                handle: { title: "Новый сотрудник" },
                element: <EmployeeCreatePage />,
              },
              {
                path: "/employees/:id",
                handle: { title: "Сотрудник" },
                element: (
                  <ValidId>
                    <EmployeePage />
                  </ValidId>
                ),
              },
              { path: "/chats/:code", handle: { title: "Чаты" }, element: <ChatsPage /> },
              { path: "/projects/new", handle: { title: "Объекты" }, element: <NewProjectPage /> },
              projectRoute,
              { path: "/new/:kind", handle: { title: "Добавить" }, element: <PickProjectPage /> },
              {
                path: "/catalog/new",
                handle: { title: "Каталог товаров" },
                element: <ProductFormPage />,
              },
              {
                path: "/catalog/import",
                handle: { title: "Каталог товаров" },
                element: <ImportPage />,
              },
              {
                path: "/catalog/:id/edit",
                handle: { title: "Каталог товаров" },
                element: (
                  <ValidId>
                    <ProductFormPage />
                  </ValidId>
                ),
              },
              {
                path: "/catalog/:id",
                handle: { title: "Товар" },
                element: (
                  <ValidId>
                    <ProductPage />
                  </ValidId>
                ),
              },
              { path: "/profile", handle: { title: "Профиль" }, element: <ProfilePage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
