import dayjs from "dayjs";
import { UserName } from "@/entities/employee";
import { currencies } from "@/entities/finance";
import { labelOf } from "@/entities/meta";
import { ProjectLink } from "@/entities/project";
import {
  ClientLink,
  clientKinds,
  contractStatuses,
  estimateCategories,
  leadSources,
  leadStatuses,
  offerStatuses,
  useClientOptions,
  useLeadOptions,
  useOfferOptions,
  type Client,
  type Contract,
  type EstimateLine,
  type Lead,
  type Offer,
} from "@/entities/sales";
import { Badge, DateText, Money, Text } from "@/shared/ui";
import type { DictionaryConfig, DictionaryField } from "@/widgets/dictionary";
import { SalesStatus } from "./ui/SalesStatus";
import { OfferDetails } from "./ui/OfferDetails";
import { ContractDetails } from "./ui/ContractDetails";
import { formatQty } from "@/shared/lib/qty";

const today = () => dayjs().format("YYYY-MM-DD");
const qty = (v: string) => formatQty(v);

const client = (required = false): DictionaryField => ({
  name: "client",
  label: "Клиент",
  type: "lookup",
  useOptions: useClientOptions,
  required,
});
const project: DictionaryField = {
  name: "project",
  label: "Объект №",
  type: "ref",
  hint: "Номер объекта. Выбор из списка появится с подключением раздела «Объекты».",
};
const clientColumn = <T extends { client: number | null }>() => ({
  key: "client",
  header: "Клиент",
  cell: (r: T) => <ClientLink id={r.client} />,
});

export const clientConfig: DictionaryConfig<Client> = {
  noun: { one: "клиент", acc: "клиента" },
  editPerm: "sales.edit",
  searchPlaceholder: "Название, контакт, телефон, email",
  defaultOrdering: "name",
  formSize: "lg",
  emptyTitle: "Клиентов пока нет",
  filters: [{ name: "kind", all: "Все клиенты", options: clientKinds }],
  rowHref: (c) => `/sales/clients/${c.id}`,
  columns: [
    {
      key: "name",
      header: "Клиент",
      sort: "name",
      cell: (c) => <Text value={c.name} sub={labelOf(clientKinds, c.kind)} />,
    },
    {
      key: "contact",
      header: "Контакт",
      cell: (c) => <Text value={c.contact_name} sub={c.phone} />,
    },
    {
      key: "email",
      header: "Email",
      cell: (c) => c.email || <span className="text-muted">—</span>,
    },
    {
      key: "created_at",
      header: "Добавлен",
      sort: "created_at",
      cell: (c) => <DateText value={c.created_at} />,
    },
  ],
  fields: [
    {
      name: "name",
      label: "Название или ФИО",
      required: true,
      placeholder: "ОАО «Манас Интернешнл»",
    },
    { name: "kind", label: "Тип", type: "select", required: true, options: clientKinds },
    { name: "contact_name", label: "Контактное лицо" },
    { name: "phone", label: "Телефон", placeholder: "+996 700 222 333" },
    { name: "email", label: "Email" },
    { name: "address", label: "Адрес" },
    { name: "requisites", label: "Реквизиты", type: "textarea" },
    { name: "contacts", label: "Другие контакты", type: "textarea" },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
  defaults: () => ({ kind: "company" }),
};

export const leadFields: DictionaryField[] = [
  {
    name: "title",
    label: "Что нужно клиенту",
    required: true,
    placeholder: "Видеонаблюдение для склада",
    wide: true,
  },
  client(),
  { name: "lead_date", label: "Дата обращения", type: "date", required: true },
  { name: "source", label: "Источник", type: "select", required: true, options: leadSources },
  { name: "status", label: "Статус", type: "select", required: true, options: leadStatuses },
  { name: "manager", label: "Менеджер", type: "user" },
  { name: "lost_reason", label: "Причина потери", hint: "Для статуса «Потеряно»." },
  { name: "comment", label: "Комментарий", type: "textarea" },
];

export const leadDefaults = () => ({ lead_date: today(), status: "new", source: "call" });

export const leadConfig: DictionaryConfig<Lead> = {
  noun: { one: "обращение", acc: "обращение" },
  editPerm: "sales.edit",
  searchPlaceholder: "Название или комментарий",
  defaultOrdering: "-lead_date",
  formSize: "lg",
  emptyTitle: "Обращений пока нет",
  period: { field: "lead_date", label: "Дата" },
  filters: [
    { name: "status", all: "Все статусы", options: leadStatuses },
    { name: "source", all: "Все источники", options: leadSources },
  ],
  columns: [
    {
      key: "lead_date",
      header: "Дата",
      sort: "lead_date",
      cell: (l) => <DateText value={l.lead_date} />,
    },
    { key: "title", header: "Обращение", cell: (l) => <Text value={l.title} sub={l.comment} /> },
    clientColumn<Lead>(),
    { key: "source", header: "Источник", cell: (l) => labelOf(leadSources, l.source) },
    { key: "manager", header: "Менеджер", cell: (l) => <UserName id={l.manager} /> },
    {
      key: "status",
      header: "Статус",
      cell: (l) => (
        <span title={l.status === "lost" ? l.lost_reason : undefined}>
          <SalesStatus options={leadStatuses} code={l.status} />
        </span>
      ),
    },
  ],
  fields: leadFields,
  defaults: leadDefaults,
};

const expired = (o: Offer) =>
  !!o.valid_until &&
  dayjs(o.valid_until).isBefore(dayjs(), "day") &&
  !["accepted", "archived", "rejected"].includes(o.status);

export const offerConfig: DictionaryConfig<Offer> = {
  noun: { one: "КП", acc: "КП" },
  editPerm: "sales.edit",
  searchPlaceholder: "Номер или название",
  defaultOrdering: "-created_at",
  formSize: "lg",
  emptyTitle: "КП пока нет",
  projectFilter: true,
  period: { field: "sent_on", label: "Отправлено" },
  filters: [
    { name: "status", all: "Все статусы", options: offerStatuses },
    {
      name: "in_plan",
      all: "План продаж: все",
      options: [
        { code: "true", label: "В плане продаж" },
        { code: "false", label: "Не в плане" },
      ],
    },
    { name: "currency", all: "Все валюты", options: currencies },
  ],
  columns: [
    {
      key: "number",
      header: "КП",
      sort: "number",
      cell: (o) => <Text value={o.number} sub={`версия ${o.version}`} />,
    },
    {
      key: "title",
      header: "Название",
      cell: (o) => <span className="font-medium">{o.title}</span>,
    },
    clientColumn<Offer>(),
    {
      key: "valid_until",
      header: "Действует до",
      sort: "valid_until",
      cell: (o) => (
        <span
          className={expired(o) ? "text-bad" : undefined}
          title={expired(o) ? "Срок истёк" : undefined}
        >
          <DateText value={o.valid_until} />
        </span>
      ),
    },
    { key: "responsible", header: "Ответственный", cell: (o) => <UserName id={o.responsible} /> },
    {
      key: "status",
      header: "Статус",
      cell: (o) => (
        <span className="flex flex-wrap gap-1">
          <SalesStatus options={offerStatuses} code={o.status} />
          {o.in_plan && <Badge tone="ok">В плане</Badge>}
        </span>
      ),
    },
  ],
  fields: [
    { name: "title", label: "Название", required: true, wide: true },
    client(),
    { name: "lead", label: "Обращение", type: "lookup", useOptions: useLeadOptions },
    project,
    { name: "responsible", label: "Ответственный", type: "user" },
    { name: "currency", label: "Валюта", type: "select", required: true, options: currencies },
    { name: "valid_until", label: "Действует до", type: "date" },
    { name: "terms_delivery", label: "Сроки поставки", placeholder: "7 рабочих дней" },
    { name: "terms_pay", label: "Условия оплаты", placeholder: "Предоплата 50%" },
    { name: "sent_method", label: "Способ отправки", placeholder: "Email, WhatsApp, лично" },
    { name: "sent_file", label: "Отправленный файл" },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
  defaults: () => ({ currency: "KGS", valid_until: dayjs().add(14, "day").format("YYYY-MM-DD") }),
  details: { title: (o) => `КП ${o.number}`, render: (o) => <OfferDetails offer={o} /> },
};

export const contractConfig: DictionaryConfig<Contract> = {
  noun: { one: "договор", acc: "договор" },
  editPerm: "sales.edit",
  searchPlaceholder: "Номер, основание, источник",
  defaultOrdering: "-signed_on",
  formSize: "lg",
  emptyTitle: "Договоров пока нет",
  projectFilter: true,
  period: { field: "signed_on", label: "Подписан" },
  filters: [{ name: "status", all: "Все статусы", options: contractStatuses }],
  columns: [
    {
      key: "number",
      header: "Договор",
      sort: "number",
      cell: (c) => <span className="font-medium">№ {c.number}</span>,
    },
    clientColumn<Contract>(),
    { key: "project", header: "Объект", cell: (c) => <ProjectLink id={c.project} /> },
    {
      key: "signed_on",
      header: "Подписан",
      sort: "signed_on",
      cell: (c) => <DateText value={c.signed_on} />,
    },
    {
      key: "amount",
      header: "Сумма",
      perm: "fin.budget",
      sort: "amount",
      className: "text-right",
      cell: (c) => <Money value={c.amount} />,
    },
    {
      key: "status",
      header: "Статус",
      cell: (c) => <SalesStatus options={contractStatuses} code={c.status} />,
    },
  ],
  fields: [
    { name: "number", label: "Номер", required: true },
    { name: "status", label: "Статус", type: "select", required: true, options: contractStatuses },
    client(),
    { name: "offer", label: "КП", type: "lookup", useOptions: useOfferOptions },
    project,
    { name: "signed_on", label: "Дата подписания", type: "date" },
    { name: "amount", label: "Сумма договора", type: "money", perm: "fin.budget" },
    {
      name: "retention_pct",
      label: "Гарантийное удержание, %",
      type: "decimal",
      perm: "fin.budget",
      placeholder: "5",
    },
    { name: "obligations", label: "Обязательства", type: "textarea" },
    { name: "stages", label: "Этапы", type: "textarea" },
    { name: "pay_terms", label: "Условия оплаты", type: "textarea" },
    { name: "appendices", label: "Приложения" },
    { name: "sign_source", label: "Источник подтверждения подписания" },
    { name: "extra_works", label: "Дополнительные работы", type: "textarea" },
    { name: "extra_basis", label: "Основание доп. работ", wide: true },
  ],
  defaults: () => ({ status: "draft" }),
  details: {
    title: (c) => `Договор № ${c.number}`,
    render: (c) => <ContractDetails contract={c} />,
  },
};

export const estimateConfig: DictionaryConfig<EstimateLine> = {
  noun: { one: "строка сметы", acc: "строку сметы" },
  editPerm: "estimate.edit",
  searchPlaceholder: "Система, зона, модель, источник",
  defaultOrdering: "position",
  formSize: "lg",
  emptyTitle: "Смета пуста",
  projectFilter: true,
  filters: [{ name: "category", all: "Все категории", options: estimateCategories }],
  columns: [
    {
      key: "position",
      header: "№",
      sort: "position",
      className: "w-px tabular-nums",
      cell: (l) => l.position,
    },
    {
      key: "name",
      header: "Позиция",
      cell: (l) => (
        <div>
          <Text value={l.name} sub={[l.model_name, l.system, l.area].filter(Boolean).join(" · ")} />
          {l.is_extra && <Badge tone="warn">Доп. работы</Badge>}
        </div>
      ),
    },
    { key: "project", header: "Объект", cell: (l) => <ProjectLink id={l.project} /> },
    { key: "category", header: "Категория", cell: (l) => labelOf(estimateCategories, l.category) },
    {
      key: "qty",
      header: "Кол-во",
      className: "text-right tabular-nums whitespace-nowrap",
      cell: (l) => `${qty(l.qty)} ${l.unit}`,
    },
    {
      key: "sale",
      header: "Цена продажи",
      perm: "fin.budget",
      className: "text-right",
      cell: (l) => <Money value={l.sale} />,
    },
    {
      key: "cost",
      header: "Себестоимость",
      perm: "fin.budget",
      className: "text-right",
      cell: (l) => <Money value={l.cost} />,
    },
  ],
  fields: [
    { ...project, required: true },
    { name: "position", label: "№ по порядку", type: "ref", required: true },
    { name: "name", label: "Наименование", required: true, wide: true },
    {
      name: "category",
      label: "Категория",
      type: "select",
      required: true,
      options: estimateCategories,
    },
    { name: "model_name", label: "Модель" },
    { name: "system", label: "Система", placeholder: "Видеонаблюдение" },
    { name: "area", label: "Зона", placeholder: "2 этаж, серверная" },
    { name: "unit", label: "Ед. изм.", required: true, placeholder: "шт" },
    { name: "qty", label: "Количество", type: "decimal", required: true },
    { name: "sale", label: "Цена продажи", type: "money", perm: "fin.budget" },
    { name: "cost", label: "Себестоимость", type: "money", perm: "fin.budget" },
    { name: "source", label: "Источник", placeholder: "Звонок клиента" },
  ],
  defaults: () => ({ unit: "шт", category: "equipment" }),
};
