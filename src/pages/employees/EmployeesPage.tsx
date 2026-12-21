import { Link, useNavigate } from "react-router";
import dayjs from "dayjs";
import { Plus } from "lucide-react";
import { useEmployees, type Employee } from "@/entities/employee";
import { labelOf, useMeta } from "@/entities/meta";
import { Can, usePermission } from "@/entities/session";
import { ResetPasswordButton } from "@/features/employee-actions";
import { getErrorMessage } from "@/shared/api";
import { useListParams, DEFAULT_PAGE_SIZE } from "@/shared/lib/useListParams";
import {
  Hint,
  Alert,
  Avatar,
  Badge,
  DataTable,
  Empty,
  Pagination,
  SearchInput,
  Select,
  Toolbar,
  type Column,
} from "@/shared/ui";

export function EmployeesPage() {
  const { data: meta } = useMeta();
  const navigate = useNavigate();
  const canEdit = usePermission("employees.edit");
  const list = useListParams(["role", "is_active"] as const);
  // По умолчанию показываем только активных.
  const isActive = list.values.is_active || "true";
  const { data, isFetching, isError, error } = useEmployees({
    ...list.query,
    is_active: isActive === "all" ? undefined : isActive,
  });

  const columns: Column<Employee>[] = [
    {
      key: "name",
      header: "Сотрудник",
      cell: (e) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={e.full_name} className={e.is_active ? undefined : "bg-muted"} />
          <div className="min-w-0">
            <div className="font-semibold">{e.full_name}</div>
            <div className="text-[13px] text-muted">{e.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Телефон",
      cell: (e) => e.phone || <span className="text-muted">—</span>,
      className: "whitespace-nowrap",
    },
    {
      key: "role",
      header: "Роль",
      cell: (e) => <Badge tone="info">{labelOf(meta?.roles, e.role)}</Badge>,
    },
    {
      key: "position",
      header: "Тип и должности",
      cell: (e) => {
        const parts = [e.employee_type_name, ...(e.job_titles ?? [])].filter(Boolean);
        return parts.length ? parts.join(", ") : <span className="text-muted">—</span>;
      },
    },
    {
      key: "status",
      header: "Статус",
      cell: (e) => (e.is_active ? <Badge tone="ok">Активен</Badge> : <Badge>Отключён</Badge>),
    },
    {
      key: "joined",
      header: "В системе с",
      cell: (e) => dayjs(e.date_joined).format("DD.MM.YYYY"),
      className: "whitespace-nowrap",
    },
    ...(canEdit
      ? [
          {
            key: "actions",
            header: <span className="sr-only">Действия</span>,
            // Клики внутри окна не должны открывать карточку строки.
            cell: (e: Employee) => (
              <span onClick={(ev) => ev.stopPropagation()} className="inline-flex">
                <ResetPasswordButton employee={e} compact />
              </span>
            ),
            className: "w-px whitespace-nowrap",
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-3.5">
      <Hint
        id="employees"
        what="Все люди, у которых есть вход в систему."
        todo="«Роль» решает, что человек может делать. «Тип» — это его специальность (монтажник, СММ). Чтобы человек не мог войти, откройте его карточку и нажмите «Отключить»."
      />
      <Toolbar
        actions={
          <Can perm="employees.create">
            <Link
              to="/employees/new"
              className="inline-flex min-h-10 items-center gap-2 rounded-ctl border border-green bg-linear-to-b from-[#07a65a] to-green px-3.5 text-sm font-medium text-white shadow-pri hover:to-green-dark"
            >
              <Plus size={18} /> Добавить сотрудника
            </Link>
          </Can>
        }
      >
        <SearchInput
          value={list.search}
          onChange={(search) => list.set({ search })}
          placeholder="ФИО или email"
        />
        <Select
          className="w-auto"
          value={list.values.role}
          onChange={(e) => list.set({ role: e.target.value })}
          aria-label="Роль"
        >
          <option value="">Все роли</option>
          {meta?.roles.map((r) => (
            <option key={r.code} value={r.code}>
              {r.label}
            </option>
          ))}
        </Select>
        <Select
          className="w-auto"
          value={isActive}
          onChange={(e) =>
            list.set({ is_active: e.target.value === "true" ? null : e.target.value })
          }
          aria-label="Статус"
        >
          <option value="true">Активные</option>
          <option value="false">Отключённые</option>
          <option value="all">Все</option>
        </Select>
      </Toolbar>

      {isError ? (
        <Alert>{getErrorMessage(error, "Не удалось загрузить сотрудников")}</Alert>
      ) : (
        <div className="space-y-3">
          <DataTable
            rows={data?.results}
            columns={columns}
            rowKey={(e) => e.id}
            loading={isFetching}
            onRowClick={(e) => navigate(`/employees/${e.id}`)}
            rowClassName={(e) => (e.is_active ? undefined : "text-muted")}
            empty={
              <Empty title={list.search ? "Никого не нашлось" : "Сотрудников нет"}>
                {list.search
                  ? "Проверьте написание или сбросьте фильтры."
                  : "Добавьте первого сотрудника кнопкой справа сверху."}
              </Empty>
            }
          />
          {data && (
            <Pagination
              count={data.count}
              page={list.page}
              pageSize={DEFAULT_PAGE_SIZE}
              onPage={(page) => list.set({ page })}
            />
          )}
        </div>
      )}
    </div>
  );
}
