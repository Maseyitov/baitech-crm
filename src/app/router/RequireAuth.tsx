import { Navigate, Outlet } from "react-router";
import { useSession } from "@/entities/session";

export function RequireAuth() {
  const token = useSession((s) => s.token);
  return token ? <Outlet /> : <Navigate to="/login" replace />;
}
