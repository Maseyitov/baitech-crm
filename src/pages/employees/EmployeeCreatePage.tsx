import { Link, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import { EmployeeForm } from "@/features/employee-form";
import { usePermission } from "@/entities/session";
import { Card, Empty } from "@/shared/ui";

export function EmployeeCreatePage() {
  const navigate = useNavigate();
  const canCreate = usePermission("employees.create");
  return (
    <div className="max-w-4xl space-y-3.5">
      <Link
        to="/employees"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy"
      >
        <ArrowLeft size={16} /> Все сотрудники
      </Link>
      {canCreate ? (
        <EmployeeForm
          onSaved={(e) => navigate(`/employees/${e.id}`, { replace: true })}
          onCancel={() => navigate("/employees")}
        />
      ) : (
        <Card>
          <Empty title="Нет права добавлять сотрудников">
            Попросите руководителя выдать нужные права.
          </Empty>
        </Card>
      )}
    </div>
  );
}
