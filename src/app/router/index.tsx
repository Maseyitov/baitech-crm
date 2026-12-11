import { createBrowserRouter, Navigate } from "react-router";
import { RequireAuth } from "./RequireAuth";
import { GuestOnly } from "./GuestOnly";
import { AppLayout } from "@/widgets/app-layout";
import { LoginPage } from "@/pages/login";
import { DashboardPage } from "@/pages/dashboard";
import { ProfilePage } from "@/pages/profile";
import { SectionPage } from "@/pages/section";
import { ChatsPage } from "@/pages/chats";
import { EmployeeCreatePage, EmployeePage, EmployeesPage } from "@/pages/employees";
import {
  AuditTab,
  EmployeeTypesTab,
  RatesTab,
  ReferencesPage,
  SystemTypesTab,
} from "@/pages/references";
import {
  ActsTab,
  ExpensesTab,
  FinancePage,
  PayKitsTab,
  PaymentsTab,
  RewardsTab,
  SnapshotsTab,
} from "@/pages/finance";
import { NotFoundPage } from "@/pages/not-found";
import { sections } from "@/shared/config/sections";

const pages: Record<string, React.ReactNode> = {
  "/dashboard": <DashboardPage />,
  "/chats": <ChatsPage />,
  "/employees": <EmployeesPage />,
};

export const router = createBrowserRouter([
  { element: <GuestOnly />, children: [{ path: "/login", element: <LoginPage /> }] },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          {
            path: "/references",
            handle: { title: "Справочники и журнал" },
            element: <ReferencesPage />,
            children: [
              { path: "rates", element: <RatesTab /> },
              { path: "system-types", element: <SystemTypesTab /> },
              { path: "employee-types", element: <EmployeeTypesTab /> },
              { path: "audit", element: <AuditTab /> },
            ],
          },
          {
            path: "/finance",
            handle: { title: "Финансы" },
            element: <FinancePage />,
            children: [
              { path: "expenses", element: <ExpensesTab /> },
              { path: "payments", element: <PaymentsTab /> },
              { path: "acts", element: <ActsTab /> },
              { path: "pay-kits", element: <PayKitsTab /> },
              { path: "rewards", element: <RewardsTab /> },
              { path: "snapshots", element: <SnapshotsTab /> },
            ],
          },
          ...sections
            .filter((s) => s.path !== "/references" && s.path !== "/finance")
            .map((s) => ({
              path: s.path,
              handle: { title: s.title },
              element: pages[s.path] ?? <SectionPage title={s.title} />,
            })),
          {
            path: "/employees/new",
            handle: { title: "Новый сотрудник" },
            element: <EmployeeCreatePage />,
          },
          { path: "/employees/:id", handle: { title: "Сотрудник" }, element: <EmployeePage /> },
          { path: "/chats/:code", handle: { title: "Чаты" }, element: <ChatsPage /> },
          // Карточки из глобального поиска; экраны появятся с подключением разделов.
          {
            path: "/projects/:id",
            handle: { title: "Объект" },
            element: <SectionPage title="Объект" />,
          },
          {
            path: "/catalog/:id",
            handle: { title: "Товар" },
            element: <SectionPage title="Товар" />,
          },
          {
            path: "/sales/clients/:id",
            handle: { title: "Клиент" },
            element: <SectionPage title="Клиент" />,
          },
          { path: "/profile", handle: { title: "Профиль" }, element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
