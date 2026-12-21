import { Navigate, Outlet, useLocation } from "react-router";
import { useMe } from "@/entities/session";
import { Card, Empty, Tabs } from "@/shared/ui";

interface Tab {
  to: string;
  label: string;
  perm: string;
}

/** Раздел из вкладок: видны только разрешённые, по умолчанию открывается первая. */
export function SectionTabs({
  base,
  tabs,
  noAccess,
}: {
  base: string;
  tabs: Tab[];
  noAccess: string;
}) {
  const { data: me } = useMe();
  const { pathname } = useLocation();
  const allowed = tabs.filter((t) => me?.permissions.includes(t.perm));

  if (allowed.length === 0)
    return (
      <Card>
        <Empty title={noAccess}>Попросите руководителя выдать нужные права.</Empty>
      </Card>
    );
  if (pathname === base || !allowed.some((t) => pathname.startsWith(t.to)))
    return <Navigate to={allowed[0]!.to} replace />;

  return (
    <div>
      {allowed.length > 1 && <Tabs items={allowed} />}
      <div key={pathname} className="tab-in">
        <Outlet />
      </div>
    </div>
  );
}
