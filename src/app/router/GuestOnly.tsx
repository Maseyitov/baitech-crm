import { Navigate, Outlet, useLocation } from "react-router";
import { useIsAuthenticated } from "@/entities/session";
import { safeReturnPath } from "./returnPath";

export function GuestOnly() {
  const location = useLocation();
  if (!useIsAuthenticated()) return <Outlet />;
  return <Navigate to={safeReturnPath(location.state)} replace />;
}
