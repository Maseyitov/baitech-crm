import { Navigate, Outlet, useLocation } from "react-router";
import { useMe } from "@/entities/session";
import { Card, Empty, Tabs } from "@/shared/ui";
import { referenceTabs } from "./tabs";

export function ReferencesPage() {
  const { data: me } = useMe();
  const { pathname } = useLocation();
  const tabs = referenceTabs.filter((t) => me?.permissions.includes(t.perm));

  if (tabs.length === 0)
    return (
      <Card>
        <Empty title="Нет доступа к справочникам">
          Попросите руководителя выдать нужные права.
        </Empty>
      </Card>
    );
  if (pathname === "/references" || !tabs.some((t) => pathname.startsWith(t.to)))
    return <Navigate to={tabs[0]!.to} replace />;

  return (
    <div>
      <Tabs items={tabs} />
      <Outlet />
    </div>
  );
}
