import { Navigate, Outlet, useLocation } from "react-router";
import { useIsAuthenticated, useMe } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { Button } from "@/shared/ui";

export function RequireAuth() {
  const isAuthenticated = useIsAuthenticated();
  const me = useMe();
  const location = useLocation();

  // Запоминаем, куда шли: после входа вернём на эту страницу.
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  if (me.isPending) {
    return <div className="grid min-h-screen place-items-center text-sm text-muted">Загрузка…</div>;
  }
  if (me.isError) {
    return (
      <div className="grid min-h-screen place-items-center text-center text-sm">
        <div className="space-y-3">
          <p className="text-bad">{getErrorMessage(me.error, "Не удалось загрузить профиль")}</p>
          <Button variant="primary" onClick={() => me.refetch()}>
            Повторить
          </Button>
        </div>
      </div>
    );
  }
  return <Outlet />;
}
