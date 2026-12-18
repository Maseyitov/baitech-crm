import { useForm, useWatch, Controller, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { labelOf, useMeta } from "@/entities/meta";
import { employeeTypeQueries } from "@/entities/reference";
import {
  MAX_ACTIVE_FOUNDERS,
  useCreateEmployee,
  useUpdateEmployee,
  type Employee,
  type EmployeeInput,
} from "@/entities/employee";
import { applyServerErrors } from "@/shared/api";
import {
  Alert,
  Button,
  Card,
  CardTitle,
  Checkbox,
  Field,
  Input,
  NewPasswordInput,
  Select,
} from "@/shared/ui";
import { createSchema, editSchema, type EmployeeFormValues } from "../model/schema";

const FIELDS = [
  "email",
  "password",
  "full_name",
  "phone",
  "role",
  "employee_type",
  "job_roles",
  "extra_perms",
  "can_manage_teams",
] as const satisfies readonly Path<EmployeeFormValues>[];

function CheckboxGroup({
  options,
  value,
  onChange,
  disabled,
}: {
  options: { code: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
}) {
  if (options.length === 0) return <p className="text-sm text-muted">Справочник пуст.</p>;
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((o) => (
        <Checkbox
          key={o.code}
          label={o.label}
          disabled={disabled}
          checked={value.includes(o.code)}
          onChange={(e) =>
            onChange(e.target.checked ? [...value, o.code] : value.filter((c) => c !== o.code))
          }
        />
      ))}
    </div>
  );
}

interface Props {
  employee?: Employee;
  onSaved: (employee: Employee) => void;
  onCancel?: () => void;
  /** Если нет права employees.edit — форма только для просмотра. */
  readOnly?: boolean;
}

export function EmployeeForm({ employee, onSaved, onCancel, readOnly }: Props) {
  const isCreate = !employee;
  const { data: meta } = useMeta();
  const { data: types } = employeeTypeQueries.useList({ page_size: 200, ordering: "name" });
  const create = useCreateEmployee();
  const update = useUpdateEmployee();
  const pending = create.isPending || update.isPending;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, dirtyFields, isDirty },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(isCreate ? createSchema : editSchema),
    values: employee && {
      full_name: employee.full_name,
      phone: employee.phone,
      role: employee.role,
      employee_type: employee.employee_type ? String(employee.employee_type) : "",
      job_roles: employee.job_roles ?? [],
      extra_perms: employee.extra_perms ?? [],
      can_manage_teams: employee.can_manage_teams,
    },
    defaultValues: isCreate
      ? {
          email: "",
          password: "",
          full_name: "",
          phone: "",
          role: "employee",
          employee_type: "",
          job_roles: [],
          extra_perms: [],
          can_manage_teams: false,
        }
      : undefined,
  });

  const role = useWatch({ control, name: "role" });
  const password = useWatch({ control, name: "password" });
  const isEmployee = role === "employee";
  const permsKnown = isCreate || employee?.extra_perms !== undefined;

  const onSubmit = (v: EmployeeFormValues) => {
    // Тип сотрудника и должности бывают только у роли «Сотрудник».
    const payload: EmployeeInput = {
      email: v.email ?? "",
      password: v.password ?? "",
      full_name: v.full_name,
      phone: v.phone,
      role: v.role,
      employee_type: isEmployee && v.employee_type ? Number(v.employee_type) : null,
      job_roles: isEmployee ? v.job_roles : [],
      extra_perms: v.extra_perms,
      can_manage_teams: v.can_manage_teams,
    };
    const onError = (error: unknown) => {
      const message = applyServerErrors(error, setError, FIELDS);
      if (message) toast.error(message);
    };

    if (isCreate) {
      create.mutate(payload, {
        onSuccess: (saved) => {
          toast.success(`Сотрудник ${saved.full_name} добавлен. Передайте ему email и пароль.`);
          onSaved(saved);
        },
        onError,
      });
      return;
    }

    // В PATCH уходят только изменённые поля: так не затираем то, что сервер не вернул (например extra_perms).
    const changed = Object.fromEntries(
      (Object.keys(dirtyFields) as (keyof EmployeeInput)[]).map((k) => [k, payload[k]]),
    ) as Partial<EmployeeInput>;
    if (dirtyFields.role && !isEmployee)
      Object.assign(changed, { employee_type: null, job_roles: [] });

    update.mutate(
      { id: employee.id, data: changed },
      {
        onSuccess: (saved) => {
          toast.success("Изменения сохранены");
          reset(undefined, { keepValues: true });
          onSaved(saved);
        },
        onError,
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
      <fieldset disabled={readOnly || pending} className="space-y-3.5">
        <Card>
          <CardTitle>Основное</CardTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ФИО" error={errors.full_name?.message}>
              <Input
                autoComplete="off"
                aria-invalid={!!errors.full_name}
                {...register("full_name")}
              />
            </Field>
            {isCreate ? (
              <Field label="Email (логин)" error={errors.email?.message}>
                <Input
                  type="email"
                  autoComplete="off"
                  placeholder="name@baitech.kg"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
              </Field>
            ) : (
              <Field label="Email (логин)" hint="Email изменить нельзя">
                <Input value={employee.email} disabled readOnly />
              </Field>
            )}
            <Field label="Телефон" error={errors.phone?.message}>
              <Input
                type="tel"
                placeholder="+996 555 000 111"
                aria-invalid={!!errors.phone}
                {...register("phone")}
              />
            </Field>
            <Field
              label="Роль"
              error={errors.role?.message}
              hint={
                role === "founder"
                  ? `Активных основателей может быть не больше ${MAX_ACTIVE_FOUNDERS}.`
                  : undefined
              }
            >
              <Select aria-invalid={!!errors.role} {...register("role")}>
                {(meta?.roles ?? [{ code: role, label: labelOf(meta?.roles, role) }]).map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.label}
                  </option>
                ))}
              </Select>
            </Field>
            {isCreate && (
              <div className="sm:col-span-2">
                <Field label="Пароль для входа" error={errors.password?.message}>
                  <NewPasswordInput
                    value={password}
                    onGenerate={(p) =>
                      setValue("password", p, { shouldDirty: true, shouldValidate: true })
                    }
                    aria-invalid={!!errors.password}
                    {...register("password")}
                  />
                </Field>
              </div>
            )}
          </div>
        </Card>

        {isEmployee && (
          <Card>
            <CardTitle>Тип и должности</CardTitle>
            <div className="space-y-4">
              <Field
                label="Тип сотрудника"
                error={errors.employee_type?.message}
                hint="Монтажник, СММ и т. д. Список ведётся в «Справочниках»."
              >
                <Select {...register("employee_type")}>
                  <option value="">Не выбран</option>
                  {types?.results.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <div>
                <p className="mb-2 text-[13.5px] font-medium text-muted">Должности</p>
                <Controller
                  control={control}
                  name="job_roles"
                  render={({ field }) => (
                    <CheckboxGroup
                      options={meta?.job_roles ?? []}
                      value={field.value}
                      onChange={field.onChange}
                      disabled={readOnly || pending}
                    />
                  )}
                />
                {errors.job_roles && (
                  <p className="mt-1 text-[12.5px] text-bad">{errors.job_roles.message}</p>
                )}
              </div>
            </div>
          </Card>
        )}

        <Card>
          <CardTitle>Доступ</CardTitle>
          <div className="space-y-4">
            <Checkbox
              label="Может управлять бригадами"
              hint="Создавать бригады и менять их состав."
              {...register("can_manage_teams")}
            />
            <div>
              <p className="mb-1 text-[13.5px] font-medium text-muted">Отдельные разрешения</p>
              <p className="mb-2 text-[12.5px] text-muted">
                Добавляются к правам роли и должностей.
              </p>
              {!permsKnown && (
                <div className="mb-3">
                  <Alert tone="info">
                    Сервер пока не присылает текущие отдельные разрешения. Если отметите здесь
                    что-то, отмеченный список заменит прежний.
                  </Alert>
                </div>
              )}
              <Controller
                control={control}
                name="extra_perms"
                render={({ field }) => (
                  <CheckboxGroup
                    options={meta?.grantable_permissions ?? []}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={readOnly || pending}
                  />
                )}
              />
            </div>
          </div>
        </Card>
      </fieldset>

      {!readOnly && (
        <div className="flex flex-wrap justify-end gap-2">
          {onCancel && <Button onClick={onCancel}>Отмена</Button>}
          <Button type="submit" variant="primary" disabled={pending || (!isCreate && !isDirty)}>
            {pending && <LoaderCircle size={16} className="animate-spin" />}
            {isCreate ? "Добавить сотрудника" : "Сохранить изменения"}
          </Button>
        </div>
      )}
    </form>
  );
}
