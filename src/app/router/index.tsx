import { createBrowserRouter, Navigate } from "react-router";
import { RequireAuth } from "./RequireAuth";
import { GuestOnly } from "./GuestOnly";
import { AppLayout } from "@/widgets/app-layout";
import { LoginPage } from "@/pages/login";
import { DashboardPage } from "@/pages/dashboard";
import { ProfilePage } from "@/pages/profile";
import { SectionPage } from "@/pages/section";
import { NotFoundPage } from "@/pages/not-found";
import { sections } from "@/shared/config/sections";

const pages: Record<string, React.ReactNode> = {
  "/dashboard": <DashboardPage />,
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
          ...sections.map((s) => ({
            path: s.path,
            handle: { title: s.title },
            element: pages[s.path] ?? <SectionPage title={s.title} />,
          })),
          { path: "/profile", handle: { title: "Профиль" }, element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
