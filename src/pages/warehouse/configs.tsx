import dayjs from "dayjs";
import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { ProductName, useProductOptions } from "@/entities/product";
import { ProjectLink } from "@/entities/project";
import {
  assetKinds,
  assetStatuses,
  assetTone,
  moveTone,
  moveTypes,
  useVehicleOptions,
  useWarehouseOptions,
  VehicleName,
  warehouseKinds,
  WarehouseName,
  type Asset,
  type StockMove,
  type Trip,
  type Warehouse,
} from "@/entities/stock";
import { formatQty } from "@/shared/lib/qty";
import { Badge, DateText, Flag, InfoList, Text } from "@/shared/ui";
import type { DictionaryConfig, DictionaryField } from "@/widgets/dictionary";
import { Period, ReturnDate, ToneBadge } from "./ui/cells";

const today = () => dayjs().format("YYYY-MM-DD");
const EDIT = "supply.edit";

const project: DictionaryField = {
  name: "project",
  label: "Объект №",
  type: "ref",
  nullable: true,
  placeholder: "5",
  hint: "Необязательно. Выбор из списка появится с подключением раздела «Объекты».",
};

const projectColumn = <T extends { project: number | null }>() => ({
  key: "project",
  header: "Объект",
  sort: "project",
  cell: (r: T) => <ProjectLink id={r.project} />,
});

const activeOptions = [
  { code: "true", label: "Используются" },
  { code: "false", label: "Не используются" },
];

export const warehouseConfig: DictionaryConfig<Warehouse> = {
  noun: { one: "склад", acc: "склад" },
  editPerm: EDIT,
  searchPlaceholder: "Название или адрес",
  defaultOrdering: "name",
  // Клик по складу открывает его остатки.
  rowHref: (w) => `/warehouse/balance?wh=${w.id}`,
  projectFilter: true,
  filters: [
    { name: "kind", all: "Все виды", options: warehouseKinds },
    { name: "active", all: "Все склады", options: activeOptions },
  ],
  columns: [
    {
      key: "name",
      header: "Склад",
      sort: "name",
      cell: (w) => <Text value={w.name} sub={w.address} />,
    },
    { key: "kind", header: "Вид", sort: "kind", cell: (w) => labelOf(warehouseKinds, w.kind) },
    projectColumn<Warehouse>(),
    { key: "responsible", header: "Ответственный", cell: (w) => <UserName id={w.responsible} /> },
    {
      key: "active",
      header: "Состояние",
      sort: "active",
      cell: (w) =>
        w.active ? <Badge tone="ok">Используется</Badge> : <Badge>Не используется</Badge>,
    },
  ],
  fields: [
    { name: "name", label: "Название", required: true, placeholder: "Главный склад" },
    { name: "kind", label: "Вид", type: "select", required: true, options: warehouseKinds },
    { name: "address", label: "Адрес", placeholder: "г. Бишкек, ул. Ахунбаева 90" },
    { ...project, hint: "Для склада на объекте." },
    { name: "responsible", label: "Ответственный", type: "user" },
    { name: "active", label: "Используется", type: "checkbox" },
  ],
  defaults: () => ({ kind: "main", active: true }),
};

export const moveConfig: DictionaryConfig<StockMove> = {
  noun: { one: "движение", acc: "движение" },
  editPerm: EDIT,
  // В API нет удаления движений: ошибку исправляют корректировкой.
  deletePerm: "",
  searchPlaceholder: "Получатель, бригада, серийный номер, основание",
  defaultOrdering: "-date",
  formSize: "lg",
  projectFilter: true,
  period: { field: "date", label: "Дата" },
  filters: [
    { name: "type", all: "Все операции", options: moveTypes },
    { name: "wh", all: "Все склады", useOptions: useWarehouseOptions },
    {
      name: "receipt_confirmed",
      all: "Получение: все",
      options: [
        { code: "true", label: "Получение подтверждено" },
        { code: "false", label: "Не подтверждено" },
      ],
    },
  ],
  columns: [
    { key: "date", header: "Дата", sort: "date", cell: (m) => <DateText value={m.date} /> },
    {
      key: "type",
      header: "Операция",
      sort: "type",
      cell: (m) => <ToneBadge options={moveTypes} tones={moveTone} code={m.type} />,
    },
    {
      key: "product",
      header: "Товар",
      sort: "product",
      cell: (m) => <ProductName id={m.product} />,
    },
    {
      key: "qty",
      header: "Кол-во",
      sort: "qty",
      className: "whitespace-nowrap text-right tabular-nums",
      cell: (m) => formatQty(m.qty),
    },
    {
      key: "wh",
      header: "Склад",
      cell: (m) =>
        m.wh_to && m.wh_to !== m.wh ? (
          <span className="whitespace-nowrap">
            <WarehouseName id={m.wh} /> → <WarehouseName id={m.wh_to} />
          </span>
        ) : (
          <WarehouseName id={m.wh} />
        ),
    },
    projectColumn<StockMove>(),
    {
      key: "receiver",
      header: "Получатель",
      cell: (m) => <Text value={m.receiver} sub={m.crew} />,
    },
    {
      key: "receipt_confirmed",
      header: "Получение",
      cell: (m) => <Flag on={m.receipt_confirmed} label="Подтв." />,
    },
  ],
  fields: [
    { name: "type", label: "Операция", type: "select", required: true, options: moveTypes },
    { name: "date", label: "Дата", type: "date", required: true },
    {
      name: "product",
      label: "Товар",
      type: "lookup",
      required: true,
      useOptions: useProductOptions,
      wide: true,
    },
    { name: "qty", label: "Количество", type: "decimal", required: true, placeholder: "10" },
    { name: "wh", label: "Склад", type: "lookup", useOptions: useWarehouseOptions },
    {
      name: "wh_to",
      label: "Склад назначения",
      type: "lookup",
      useOptions: useWarehouseOptions,
      hint: "Для перемещения.",
    },
    project,
    { name: "receiver", label: "Получатель", placeholder: "Прораб Азамат" },
    { name: "crew", label: "Бригада", placeholder: "Бригада №1" },
    { name: "basis", label: "Основание", placeholder: "Накладная №455" },
    { name: "serials", label: "Серийные номера", placeholder: "SN-1, SN-2" },
    { name: "receipt_confirmed", label: "Получение подтверждено", type: "checkbox" },
  ],
  defaults: () => ({ type: "in", date: today() }),
};

export const assetConfig: DictionaryConfig<Asset> = {
  noun: { one: "единица техники", acc: "единицу" },
  editPerm: EDIT,
  searchPlaceholder: "Название, инвентарный номер, у кого",
  defaultOrdering: "name",
  formSize: "lg",
  projectFilter: true,
  filters: [
    { name: "kind", all: "Все виды", options: assetKinds },
    { name: "status", all: "Все статусы", options: assetStatuses },
  ],
  columns: [
    {
      key: "name",
      header: "Название",
      sort: "name",
      cell: (a) => <Text value={a.name} sub={a.code} />,
    },
    { key: "kind", header: "Вид", sort: "kind", cell: (a) => labelOf(assetKinds, a.kind) },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (a) => <ToneBadge options={assetStatuses} tones={assetTone} code={a.status} />,
    },
    { key: "holder", header: "У кого", sort: "holder", cell: (a) => a.holder || "—" },
    projectColumn<Asset>(),
    { key: "return_on", header: "Вернуть", sort: "return_on", cell: (a) => <ReturnDate a={a} /> },
    {
      key: "busy",
      header: "Занят",
      sort: "busy_from",
      cell: (a) => <Period from={a.busy_from} to={a.busy_to} />,
    },
  ],
  details: {
    title: (a) => (a.code ? `${a.name} · ${a.code}` : a.name),
    render: (a) => (
      <InfoList
        items={[
          ["Вид", labelOf(assetKinds, a.kind)],
          ["Статус", <ToneBadge options={assetStatuses} tones={assetTone} code={a.status} />],
          ["Серийный номер", a.serial],
          ["Владелец", a.owner],
          ["У кого", a.holder],
          ["Объект", a.project && <ProjectLink id={a.project} />],
          ["Выдан", a.issued_on && <DateText value={a.issued_on} />],
          ["Вернуть", a.return_on && <ReturnDate a={a} />],
          ["Занят", (a.busy_from || a.busy_to) && <Period from={a.busy_from} to={a.busy_to} />],
          ["Характеристики", a.specs],
          ["Обслуживание", a.service_note],
          ["Документы", a.docs],
          ["Заметка", a.note],
        ]}
      />
    ),
  },
  fields: [
    { name: "name", label: "Название", required: true, placeholder: "Перфоратор Bosch" },
    { name: "code", label: "Инвентарный номер", placeholder: "BT-2026-014" },
    { name: "kind", label: "Вид", type: "select", required: true, options: assetKinds },
    { name: "status", label: "Статус", type: "select", required: true, options: assetStatuses },
    { name: "serial", label: "Серийный номер", placeholder: "SN-45871" },
    { name: "owner", label: "Владелец", placeholder: "ОсОО «БайТех»" },
    { name: "holder", label: "У кого", placeholder: "Мастер Азамат" },
    project,
    { name: "issued_on", label: "Выдан", type: "date" },
    { name: "return_on", label: "Вернуть до", type: "date" },
    { name: "busy_from", label: "Занят с", type: "date" },
    { name: "busy_to", label: "Занят по", type: "date" },
    { name: "specs", label: "Характеристики", type: "textarea" },
    { name: "service_note", label: "Обслуживание", type: "textarea" },
    { name: "docs", label: "Документы", type: "textarea" },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
  defaults: () => ({ kind: "tool", status: "free" }),
};

const km = (t: Trip) =>
  t.km_start != null && t.km_end != null && t.km_end >= t.km_start
    ? `${formatQty(String(t.km_end - t.km_start))} км`
    : null;

export const tripConfig: DictionaryConfig<Trip> = {
  noun: { one: "рейс", acc: "рейс" },
  editPerm: EDIT,
  searchPlaceholder: "Водитель, цель, номер, маршрут",
  defaultOrdering: "-date",
  formSize: "lg",
  projectFilter: true,
  period: { field: "date", label: "Дата" },
  filters: [{ name: "vehicle", all: "Весь транспорт", useOptions: useVehicleOptions }],
  columns: [
    { key: "date", header: "Дата", sort: "date", cell: (t) => <DateText value={t.date} /> },
    {
      key: "vehicle",
      header: "Транспорт",
      sort: "vehicle",
      cell: (t) => <VehicleName id={t.vehicle} />,
    },
    { key: "driver", header: "Водитель", sort: "driver", cell: (t) => t.driver || "—" },
    {
      key: "route",
      header: "Маршрут",
      cell: (t) => <Text value={t.route} sub={t.purpose} />,
    },
    projectColumn<Trip>(),
    {
      key: "depart",
      header: "Выезд",
      sort: "depart_plan",
      cell: (t) => <DateText value={t.depart_fact ?? t.depart_plan} time />,
    },
    {
      key: "return",
      header: "Возврат",
      sort: "return_plan",
      cell: (t) => <DateText value={t.return_fact ?? t.return_plan} time />,
    },
    { key: "km", header: "Пробег", className: "text-right", cell: (t) => km(t) ?? "—" },
  ],
  details: {
    title: (t) => `Рейс${t.number ? ` ${t.number}` : ""} · ${dayjs(t.date).format("DD.MM.YYYY")}`,
    render: (t) => (
      <InfoList
        items={[
          ["Транспорт", t.vehicle && <VehicleName id={t.vehicle} />],
          ["Водитель", t.driver],
          ["Цель", t.purpose],
          ["Маршрут", t.route],
          ["Объект", t.project && <ProjectLink id={t.project} />],
          ["Груз", t.cargo],
          ["Накладные", t.waybills],
          ["Выезд по плану", t.depart_plan && <DateText value={t.depart_plan} time />],
          ["Возврат по плану", t.return_plan && <DateText value={t.return_plan} time />],
          ["Выезд фактически", t.depart_fact && <DateText value={t.depart_fact} time />],
          ["Возврат фактически", t.return_fact && <DateText value={t.return_fact} time />],
          [
            "Одометр",
            t.km_start != null &&
              `${t.km_start} → ${t.km_end ?? "…"} км${km(t) ? ` (${km(t)})` : ""}`,
          ],
          ["Топливо", t.fuel && `${formatQty(t.fuel)} л`],
          ["Создал", t.created_by && <UserName id={t.created_by} />],
        ]}
      />
    ),
  },
  fields: [
    { name: "date", label: "Дата", type: "date", required: true },
    { name: "number", label: "Номер рейса", placeholder: "Р-2026-015" },
    { name: "vehicle", label: "Транспорт", type: "lookup", useOptions: useVehicleOptions },
    { name: "driver", label: "Водитель", placeholder: "Токтогул" },
    { name: "route", label: "Маршрут", placeholder: "Бишкек — Токмок" },
    { name: "purpose", label: "Цель", placeholder: "Доставка на объект" },
    project,
    { name: "cargo", label: "Груз", placeholder: "Кабель, камеры" },
    { name: "depart_plan", label: "Выезд по плану", type: "datetime" },
    { name: "return_plan", label: "Возврат по плану", type: "datetime" },
    { name: "depart_fact", label: "Выезд фактически", type: "datetime" },
    { name: "return_fact", label: "Возврат фактически", type: "datetime" },
    { name: "km_start", label: "Одометр при выезде, км", type: "int" },
    { name: "km_end", label: "Одометр при возврате, км", type: "int" },
    { name: "fuel", label: "Топливо, л", type: "decimal", placeholder: "42.5" },
    { name: "waybills", label: "Накладные", type: "textarea" },
  ],
  defaults: () => ({ date: today() }),
};
