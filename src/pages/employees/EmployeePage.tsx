import { Link, useNavigate, useParams } from "react-router";
import dayjs from "dayjs";
import { ArrowLeft } from "lucide-react";
import { useEmployee } from "@/entities/employee";
import { labelOf, useMeta } from "@/entities/meta";
import { Can, usePermission } from "@/entities/session";
import { EmployeeForm } from "@/features/employee-form";
import { ResetPasswordButton, ToggleActiveButton } from "@/features/employee-actions";
import { getErrorMessage } from "@/shared/api";
import { Alert, Avatar, Badge, Card } from "@/shared/ui";

export function EmployeePage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { data: employee, isPending, isError, error } = useEmployee(id);
  const { data: meta } = useMeta();
  const canEdit = usePermission("employees.edit");

  return (
    <div className="max-w-4xl space-y-3.5">
      <Link
        to="/employees"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy"
      >
        <ArrowLeft size={16} /> Все сотрудники
      </Link>

      {isPending && <Card className="h-24 animate-pulse" />}
      {isError && <Alert>{getErrorMessage(error, "Не удалось загрузить сотрудника")}</Alert>}

      {employee && (
        <>
          <Card className="flex flex-wrap items-center gap-4">
            <Avatar
              name={employee.full_name}
              className={`size-14 text-lg ${employee.is_active ? "" : "bg-muted"}`}
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg text-navy">{employee.full_name}</h2>
              <p className="text-sm text-muted">
                {employee.email} · в системе с {dayjs(employee.date_joined).format("DD.MM.YYYY")}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone="info">{labelOf(meta?.roles, employee.role)}</Badge>
                {employee.is_active ? (
                  <Badge tone="ok">Активен</Badge>
                ) : (
                  <Badge tone="warn">Отключён — не может войти</Badge>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Can perm="employees.edit">
                <ResetPasswordButton employee={employee} />
              </Can>
              <Can perm="employees.delete">
                <ToggleActiveButton employee={employee} />
              </Can>
            </div>
          </Card>
          <EmployeeForm
            employee={employee}
            readOnly={!canEdit}
            onSaved={() => {}}
            onCancel={() => navigate("/employees")}
          />
        </>
      )}
    </div>
  );
}
