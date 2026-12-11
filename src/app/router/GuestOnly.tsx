import { Navigate, Outlet } from "react-router";
import { useIsAuthenticated } from "@/entities/session";

export function GuestOnly() {
  return useIsAuthenticated() ? <Navigate to="/" replace /> : <Outlet />;
}
