import { createBrowserRouter, Navigate } from "react-router";
import { RequireAuth } from "./RequireAuth";
import { GuestOnly } from "./GuestOnly";
import { AppLayout } from "@/widgets/app-layout";
import { LoginPage } from "@/pages/login";
import { ClientsPage } from "@/pages/clients";
import { ProfilePage } from "@/pages/profile";
import { NotFoundPage } from "@/pages/not-found";

export const router = createBrowserRouter([
  { element: <GuestOnly />, children: [{ path: "/login", element: <LoginPage /> }] },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/clients" replace /> },
          { path: "/clients", element: <ClientsPage /> },
          { path: "/profile", element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
