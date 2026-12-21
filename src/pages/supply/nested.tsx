import dayjs from "dayjs";
import { currencies } from "@/entities/finance";
import { ProductName, useProductOptions } from "@/entities/product";
import {
  RequestName,
  useRequestOptions,
  type Delivery,
  type Purchase,
  type SupplyItem,
} from "@/entities/supply";
import { formatQty } from "@/shared/lib/qty";
import { DateText, Money, Text } from "@/shared/ui";
import type { DictionaryConfig, DictionaryField } from "@/widgets/dictionary";
import { DeliveryDetails } from "./ui/DeliveryDetails";
import { DeliveryState } from "./ui/cells";

const today = () => dayjs().format("YYYY-MM-DD");
const EDIT = "supply.edit";

export const currencyField: DictionaryField = {
  name: "currency",
  label: "Валюта",
  type: "select",
  options: currencies,
};

const requestField: DictionaryField = {
  name: "request",
  label: "Заявка",
  type: "lookup",
  required: true,
  useOptions: useRequestOptions,
  wide: true,
};

const requestColumn = <T extends { request: number }>() => ({
  key: "request",
  header: "Заявка",
  sort: "request",
  cell: (r: T) => <RequestName id={r.request} />,
});

export const purchaseConfig: DictionaryConfig<Purchase> = {
  noun: { one: "закупка", acc: "закупку" },
  editPerm: EDIT,
  searchPlaceholder: "Поставщик, валюта, источник",
  defaultOrdering: "-ordered_at",
  formSize: "lg",
  period: { field: "ordered_at", label: "Заказано" },
  filters: [{ name: "request", all: "Все заявки", useOptions: useRequestOptions }],
  emptyTitle: "Закупок пока нет",
  columns: [
    {
      key: "ordered_at",
      header: "Заказано",
      sort: "ordered_at",
      cell: (p) => <DateText value={p.ordered_at} />,
    },
    requestColumn<Purchase>(),
    {
      key: "supplier",
      header: "Поставщик",
      sort: "supplier",
      cell: (p) => <Text value={p.supplier} sub={p.source} />,
    },
    {
      key: "quantity",
      header: "Кол-во",
      sort: "quantity",
      className: "whitespace-nowrap text-right tabular-nums",
      cell: (p) => formatQty(p.quantity),
    },
    {
      key: "price",
      header: "Цена",
      sort: "price",
      perm: "finance.view",
      className: "text-right",
      cell: (p) => <Money value={p.price} currency={p.currency} />,
    },
  ],
  fields: [
    requestField,
    { name: "quantity", label: "Количество", type: "decimal", required: true, placeholder: "10" },
    { name: "ordered_at", label: "Дата заказа", type: "date" },
    { name: "supplier", label: "Поставщик", placeholder: "ОсОО «ТехноСнаб»" },
    { name: "source", label: "Источник", placeholder: "Счёт №12 / звонок" },
    { name: "price", label: "Цена", type: "money", perm: "finance.view", placeholder: "12500.00" },
    { ...currencyField, perm: "finance.view" },
  ],
  defaults: () => ({ ordered_at: today(), currency: "KGS" }),
};

export const deliveryConfig: DictionaryConfig<Delivery> = {
  noun: { one: "поставка", acc: "поставку" },
  editPerm: EDIT,
  searchPlaceholder: "Перевозчик, рейс, машина, накладная",
  defaultOrdering: "-shipped_at",
  formSize: "lg",
  period: { field: "shipped_at", label: "Отгружено" },
  filters: [{ name: "request", all: "Все заявки", useOptions: useRequestOptions }],
  emptyTitle: "Поставок пока нет",
  columns: [
    {
      key: "shipped_at",
      header: "Отгружено",
      sort: "shipped_at",
      cell: (d) => <DateText value={d.shipped_at} />,
    },
    requestColumn<Delivery>(),
    {
      key: "quantity",
      header: "Кол-во",
      sort: "quantity",
      className: "whitespace-nowrap text-right tabular-nums",
      cell: (d) => formatQty(d.quantity),
    },
    {
      key: "carrier",
      header: "Перевозчик",
      cell: (d) => (
        <Text value={d.carrier} sub={[d.vehicle, d.waybill].filter(Boolean).join(" · ")} />
      ),
    },
    { key: "to_addr", header: "Куда", cell: (d) => <Text value={d.to_addr} sub={d.receiver} /> },
    { key: "state", header: "Приёмка", sort: "accepted_at", cell: (d) => <DeliveryState d={d} /> },
  ],
  details: {
    title: (d) => `Поставка №${d.id}`,
    render: (d) => <DeliveryDetails delivery={d} />,
  },
  fields: [
    requestField,
    { name: "quantity", label: "Отгружено, кол-во", type: "decimal", required: true },
    { name: "shipped_at", label: "Дата отгрузки", type: "date" },
    { name: "carrier", label: "Перевозчик", placeholder: "ИП Сыдыков" },
    { name: "vehicle", label: "Машина", placeholder: "Hiace 01KG555ABC" },
    { name: "trip", label: "Рейс" },
    { name: "waybill", label: "Накладная", placeholder: "ТТН-455" },
    { name: "from_addr", label: "Откуда" },
    { name: "to_addr", label: "Куда" },
    { name: "receiver", label: "Получатель", placeholder: "Прораб Азамат" },
  ],
  defaults: () => ({ shipped_at: today() }),
};

export const supplyItemConfig: DictionaryConfig<SupplyItem> = {
  noun: { one: "позиция", acc: "позицию" },
  createPerm: "supply.create",
  editPerm: EDIT,
  deletePerm: "supply.delete",
  searchPlaceholder: "Валюта или комментарий",
  defaultOrdering: "id",
  emptyTitle: "Позиций пока нет",
  columns: [
    {
      key: "product",
      header: "Товар",
      sort: "product",
      cell: (i) => <ProductName id={i.product} />,
    },
    {
      key: "quantity",
      header: "Кол-во",
      sort: "quantity",
      className: "whitespace-nowrap text-right tabular-nums",
      cell: (i) => formatQty(i.quantity),
    },
    {
      key: "unit_price",
      header: "Цена за ед.",
      sort: "unit_price",
      perm: "finance.view",
      className: "text-right",
      cell: (i) => <Money value={i.unit_price} currency={i.currency} />,
    },
    { key: "comment", header: "Комментарий", cell: (i) => i.comment || "—" },
  ],
  fields: [
    {
      name: "product",
      label: "Товар",
      type: "lookup",
      required: true,
      useOptions: useProductOptions,
    },
    { name: "quantity", label: "Количество", type: "decimal", required: true, placeholder: "10" },
    {
      name: "unit_price",
      label: "Цена за единицу",
      type: "money",
      perm: "finance.view",
      placeholder: "12500.00",
    },
    { ...currencyField, perm: "finance.view" },
    { name: "comment", label: "Комментарий", type: "textarea" },
  ],
  defaults: () => ({ currency: "KGS" }),
};
