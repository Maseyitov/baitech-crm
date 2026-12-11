import { Navigate, Outlet } from "react-router";
import { useIsAuthenticated, useMe } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { Button } from "@/shared/ui";

export function RequireAuth() {
  const isAuthenticated = useIsAuthenticated();
  const me = useMe();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (me.isPending) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-slate-500">Загрузка…</div>
    );
  }
  if (me.isError) {
    return (
      <div className="grid min-h-screen place-items-center text-center text-sm">
        <div className="space-y-3">
          <p className="text-danger">{getErrorMessage(me.error, "Не удалось загрузить профиль")}</p>
          <Button onClick={() => me.refetch()}>Повторить</Button>
        </div>
      </div>
    );
  }
  return <Outlet />;
}
