import { UserName, useEmployeeOptions } from "@/entities/employee";
import { useMeta } from "@/entities/meta";
import { projectStatuses, projectTone, type Project } from "@/entities/project";
import { useClientOptions } from "@/entities/sales";
import { Money, StatusBadge, Text } from "@/shared/ui";
import type { DictionaryConfig } from "@/widgets/dictionary";
import { Dates } from "./ui/Dates";

const useCurrencyOptions = () => useMeta().data?.currencies;

export const projectConfig: DictionaryConfig<Project> = {
  noun: { one: "объект", acc: "объект" },
  createPerm: "projects.create",
  editPerm: "projects.edit",
  deletePerm: "projects.delete",
  searchPlaceholder: "Название, код, заказчик, адрес",
  defaultOrdering: "-created_at",
  formSize: "lg",
  rowHref: (p) => `/projects/${p.id}`,
  period: { field: "plan_start", label: "Начало" },
  filters: [
    { name: "status", all: "Все статусы", options: projectStatuses },
    { name: "pm", all: "Все руководители", useOptions: useEmployeeOptions },
    { name: "client", all: "Все клиенты", useOptions: useClientOptions },
    { name: "currency", all: "Все валюты", useOptions: useCurrencyOptions },
  ],
  emptyTitle: "Объектов пока нет",
  columns: [
    {
      key: "name",
      header: "Объект",
      sort: "name",
      cell: (p) => <Text value={p.name} sub={[p.code, p.customer].filter(Boolean).join(" · ")} />,
    },
    { key: "address", header: "Адрес", cell: (p) => p.address || "—" },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (p) => <StatusBadge options={projectStatuses} tones={projectTone} code={p.status} />,
    },
    { key: "pm", header: "Руководитель", cell: (p) => <UserName id={p.pm} /> },
    {
      key: "plan",
      header: "Сроки по плану",
      sort: "plan_start",
      cell: (p) => <Dates from={p.plan_start} to={p.plan_end} />,
    },
    {
      key: "estimated_price",
      header: "Стоимость",
      sort: "estimated_price",
      perm: "finance.view",
      className: "text-right",
      cell: (p) => <Money value={p.estimated_price} currency={p.currency} />,
    },
  ],
  createHref: "/projects/new",
  fields: [
    {
      name: "name",
      label: "Название",
      required: true,
      wide: true,
      placeholder: "СКС офиса «Манас Интернешнл»",
    },
    {
      name: "code",
      label: "Код",
      placeholder: "DEMO-5",
      hint: "Уникальный, сохраняется заглавными буквами.",
    },
    { name: "customer", label: "Заказчик", placeholder: "ОАО «Манас Интернешнл»" },
    { name: "address", label: "Адрес", wide: true },
    { name: "site_contact", label: "Контакт на объекте", placeholder: "Айбек, +996 700 222 333" },
    { name: "pm", label: "Руководитель проекта", type: "user" },
    { name: "status", label: "Статус", type: "select", options: projectStatuses },
    {
      name: "status_reason",
      label: "Причина статуса",
      hint: "Обязательна для статусов «Приостановлен» и «Архив».",
    },
    { name: "currency", label: "Валюта", type: "select", options: "currencies" },
    { name: "estimated_price", label: "Сметная стоимость", type: "money", perm: "finance.view" },
    { name: "actual_price", label: "Фактическая стоимость", type: "money", perm: "finance.view" },
    { name: "plan_start", label: "Начало по плану", type: "date" },
    { name: "plan_end", label: "Окончание по плану", type: "date" },
    { name: "fact_start", label: "Начало фактически", type: "date" },
    { name: "fact_end", label: "Окончание фактически", type: "date" },
  ],
};
