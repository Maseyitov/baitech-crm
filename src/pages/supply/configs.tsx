import { UserName } from "@/entities/employee";
import { useProductOptions } from "@/entities/product";
import { ProjectLink } from "@/entities/project";
import { fundingKinds, type Supply, type SupplyRequest } from "@/entities/supply";
import { formatQty } from "@/shared/lib/qty";
import { DateText, Money, Text } from "@/shared/ui";
import type { DictionaryConfig, DictionaryField } from "@/widgets/dictionary";
import { currencyField } from "./nested";
import { RequestState } from "./ui/cells";
import { RequestDetails } from "./ui/RequestDetails";
import { SupplyDetails } from "./ui/SupplyDetails";

const project: DictionaryField = {
  name: "project",
  label: "Объект №",
  type: "ref",
  required: true,
  placeholder: "5",
  hint: "Номер объекта. Выбор из списка появится с подключением раздела «Объекты».",
};

const projectColumn = <T extends { project: number }>() => ({
  key: "project",
  header: "Объект",
  sort: "project",
  cell: (r: T) => <ProjectLink id={r.project} />,
});

export const requestConfig: DictionaryConfig<SupplyRequest> = {
  noun: { one: "заявка", acc: "заявку" },
  createPerm: "supply.create",
  editPerm: "supply.edit",
  searchPlaceholder: "Наименование, модель, поставщик",
  defaultOrdering: "-created_at",
  formSize: "lg",
  projectFilter: true,
  period: { field: "planned_date", label: "Нужно к" },
  filters: [
    {
      name: "approved",
      all: "Согласование: все",
      options: [
        { code: "true", label: "Согласованы" },
        { code: "false", label: "Не согласованы" },
      ],
    },
    {
      name: "cancelled",
      all: "Включая отменённые",
      options: [
        { code: "false", label: "Без отменённых" },
        { code: "true", label: "Только отменённые" },
      ],
    },
    { name: "funding", all: "Любое финансирование", options: fundingKinds },
  ],
  columns: [
    { key: "id", header: "№", sort: "id", className: "tabular-nums text-muted", cell: (r) => r.id },
    {
      key: "title",
      header: "Материал",
      sort: "title",
      cell: (r) => (
        <Text value={r.title} sub={[r.model_name, r.system, r.area].filter(Boolean).join(" · ")} />
      ),
    },
    projectColumn<SupplyRequest>(),
    {
      key: "quantity",
      header: "Кол-во",
      sort: "quantity",
      className: "whitespace-nowrap text-right tabular-nums",
      cell: (r) => (
        <span className="whitespace-nowrap">
          {formatQty(r.quantity, r.unit)}
          {r.approved_qty && r.approved_qty !== r.quantity && (
            <span className="block text-[12.5px] text-muted">
              согл. {formatQty(r.approved_qty)}
            </span>
          )}
        </span>
      ),
    },
    {
      key: "planned_date",
      header: "Нужно к",
      sort: "planned_date",
      cell: (r) => <DateText value={r.planned_date} />,
    },
    { key: "supplier", header: "Поставщик", sort: "supplier", cell: (r) => r.supplier || "—" },
    {
      key: "price",
      header: "Цена за ед.",
      sort: "price",
      perm: "finance.view",
      className: "text-right",
      cell: (r) => <Money value={r.price} currency={r.currency} />,
    },
    { key: "state", header: "Состояние", sort: "approved", cell: (r) => <RequestState r={r} /> },
  ],
  details: {
    title: (r) => `Заявка №${r.id} · ${r.title}`,
    render: (r) => <RequestDetails request={r} />,
  },
  fields: [
    {
      name: "title",
      label: "Наименование",
      required: true,
      placeholder: "Кабель UTP cat.6",
      wide: true,
    },
    project,
    {
      name: "product",
      label: "Товар из каталога",
      type: "lookup",
      useOptions: useProductOptions,
      hint: "Необязательно, если товара ещё нет в каталоге.",
    },
    { name: "quantity", label: "Количество", type: "decimal", required: true, placeholder: "1200" },
    { name: "unit", label: "Единица", placeholder: "м" },
    { name: "approved_qty", label: "Согласованное количество", type: "decimal" },
    { name: "planned_date", label: "Нужно к", type: "date" },
    { name: "model_name", label: "Модель", placeholder: "UTP-C6-305" },
    { name: "supplier", label: "Поставщик", placeholder: "ОсОО «ТехноСнаб»" },
    { name: "system", label: "Система", placeholder: "Видеонаблюдение" },
    { name: "area", label: "Зона", placeholder: "2 этаж, серверная" },
    {
      name: "price",
      label: "Цена за единицу",
      type: "money",
      perm: "finance.view",
      placeholder: "28.00",
    },
    { ...currencyField, perm: "finance.view" },
    { name: "funding", label: "Финансирование", type: "select", options: fundingKinds },
    { name: "responsible", label: "Ответственный", type: "user" },
    { name: "replaced_model", label: "Заменена модель" },
    { name: "replace_basis", label: "Основание замены" },
    { name: "comment", label: "Комментарий", type: "textarea" },
  ],
  defaults: () => ({ currency: "KGS", funding: "company" }),
};

export const supplyConfig: DictionaryConfig<Supply> = {
  noun: { one: "список материалов", acc: "список" },
  createPerm: "supply.create",
  editPerm: "supply.edit",
  deletePerm: "supply.delete",
  searchPlaceholder: "Название списка",
  defaultOrdering: "-updated_at",
  projectFilter: true,
  emptyTitle: "Списков материалов пока нет",
  columns: [
    {
      key: "title",
      header: "Список",
      sort: "title",
      cell: (s) => <Text value={s.title} sub={s.comment} />,
    },
    projectColumn<Supply>(),
    { key: "created_by", header: "Автор", cell: (s) => <UserName id={s.created_by} /> },
    {
      key: "updated_at",
      header: "Изменён",
      sort: "updated_at",
      cell: (s) => <DateText value={s.updated_at} />,
    },
  ],
  details: {
    title: (s) => s.title,
    render: (s) => <SupplyDetails supply={s} />,
  },
  fields: [
    {
      name: "title",
      label: "Название",
      required: true,
      placeholder: "Монтаж видеонаблюдения, 2 этаж",
    },
    project,
    { name: "comment", label: "Комментарий", type: "textarea" },
  ],
};
