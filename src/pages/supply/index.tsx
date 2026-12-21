import { Navigate, Outlet } from "react-router";
import { usePermission } from "@/entities/session";
import { Card, Empty } from "@/shared/ui";

export { RequestsTab } from "./RequestsTab";
export { PurchasesTab } from "./PurchasesTab";
export { DeliveriesTab } from "./DeliveriesTab";

/** «Снабжение»: вкладки Заявки / Закупки / Поставки и приёмка, как у бэкенда. */
export function SupplyPage() {
  const can = usePermission("supply.view");
  if (!can)
    return (
      <Card>
        <Empty title="Нет доступа к снабжению">Попросите руководителя выдать нужные права.</Empty>
      </Card>
    );
  return <Outlet />;
}

export const SupplyIndex = () => <Navigate to="/supply/requests" replace />;
