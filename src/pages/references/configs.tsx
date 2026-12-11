import dayjs from "dayjs";
import type { EmployeeType, Rate, SystemType } from "@/entities/reference";
import { formatMoney } from "@/shared/lib/money";
import type { DictionaryConfig } from "@/widgets/dictionary";

export const rateConfig: DictionaryConfig<Rate> = {
  noun: { one: "расценка", acc: "расценку" },
  editPerm: "fin.rates",
  emptyTitle: "Справочник пуст",
  searchPlaceholder: "Название работы",
  defaultOrdering: "name",
  columns: [
    {
      key: "name",
      header: "Работа",
      sort: "name",
      cell: (r) => <span className="font-medium">{r.name}</span>,
    },
    { key: "unit", header: "Ед. изм.", cell: (r) => r.unit, className: "whitespace-nowrap" },
    {
      key: "price",
      header: "Цена",
      sort: "price",
      cell: (r) => formatMoney(r.price),
      className: "text-right tabular-nums whitespace-nowrap",
    },
  ],
  fields: [
    { name: "name", label: "Название работы", required: true, placeholder: "Монтаж IP-камеры" },
    { name: "unit", label: "Единица измерения", required: true, placeholder: "шт, м, комплект" },
    {
      name: "price",
      label: "Цена за единицу, сом",
      type: "money",
      required: true,
      placeholder: "12500.00",
    },
  ],
  toValues: (r) => ({ name: r.name, unit: r.unit, price: r.price }),
};

export const systemTypeConfig: DictionaryConfig<SystemType> = {
  noun: { one: "тип системы", acc: "тип системы" },
  editPerm: "passport.edit",
  emptyTitle: "Справочник пуст",
  searchPlaceholder: "Название или описание",
  defaultOrdering: "name",
  columns: [
    {
      key: "name",
      header: "Система",
      sort: "name",
      cell: (r) => <span className="font-medium">{r.name}</span>,
    },
    {
      key: "description",
      header: "Описание",
      cell: (r) => r.description || <span className="text-muted">—</span>,
    },
  ],
  fields: [
    { name: "name", label: "Название", required: true, placeholder: "Видеонаблюдение" },
    { name: "description", label: "Описание", type: "textarea" },
  ],
  toValues: (r) => ({ name: r.name, description: r.description ?? "" }),
};

export const employeeTypeConfig: DictionaryConfig<EmployeeType> = {
  noun: { one: "тип сотрудника", acc: "тип сотрудника" },
  editPerm: "employee_types.manage",
  emptyTitle: "Справочник пуст",
  searchPlaceholder: "Название",
  defaultOrdering: "name",
  columns: [
    {
      key: "name",
      header: "Тип сотрудника",
      sort: "name",
      cell: (r) => <span className="font-medium">{r.name}</span>,
    },
    {
      key: "created",
      header: "Добавлен",
      sort: "created_at",
      cell: (r) => dayjs(r.created_at).format("DD.MM.YYYY"),
      className: "whitespace-nowrap",
    },
  ],
  fields: [
    {
      name: "name",
      label: "Название",
      required: true,
      placeholder: "Монтажник",
      hint: "Должно быть уникальным (без учёта регистра).",
    },
  ],
  toValues: (r) => ({ name: r.name }),
};
