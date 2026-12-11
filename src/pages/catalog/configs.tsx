import { currencies } from "@/entities/finance";
import type { Product } from "@/entities/product";
import { AuthImage, Badge, Money, Text } from "@/shared/ui";
import type { DictionaryConfig } from "@/widgets/dictionary";

export const productConfig: DictionaryConfig<Product> = {
  noun: { one: "товар", acc: "товар" },
  editPerm: "products.manage",
  deletePerm: "products.delete",
  searchPlaceholder: "Название, артикул, код, производитель, модель",
  defaultOrdering: "name",
  formSize: "lg",
  emptyTitle: "Каталог пуст",
  rowHref: (p) => `/catalog/${p.id}`,
  filters: [
    { name: "currency", all: "Все валюты", options: currencies },
    {
      name: "serial_tracking",
      all: "Учёт: любой",
      options: [
        { code: "true", label: "С серийными номерами" },
        { code: "false", label: "Без серийных номеров" },
      ],
    },
  ],
  columns: [
    {
      key: "photo",
      header: <span className="sr-only">Фото</span>,
      className: "w-px",
      cell: (p) => <AuthImage src={p.photo} alt="" className="size-11 rounded-lg" />,
    },
    {
      key: "name",
      header: "Товар",
      sort: "name",
      cell: (p) => (
        <div>
          <Text value={p.name} sub={[p.manufacturer, p.model_name].filter(Boolean).join(" · ")} />
          {p.serial_tracking && <Badge tone="info">Серийный учёт</Badge>}
        </div>
      ),
    },
    {
      key: "sku",
      header: "Артикул",
      sort: "sku",
      cell: (p) => <Text value={p.sku} sub={p.code} />,
    },
    { key: "unit", header: "Ед.", cell: (p) => p.unit },
    {
      key: "price",
      header: "Цена",
      perm: "finance.view",
      sort: "price",
      className: "text-right",
      cell: (p) => <Money value={p.price} currency={p.currency} />,
    },
    {
      key: "buy_price",
      header: "Закупка",
      perm: "fin.prices",
      className: "text-right",
      cell: (p) => <Money value={p.buy_price} currency={p.currency} />,
    },
  ],
  fields: [
    {
      name: "name",
      label: "Название",
      required: true,
      wide: true,
      placeholder: "IP-камера купольная 4 Мп",
    },
    { name: "sku", label: "Артикул", placeholder: "CAM-IP-4D" },
    { name: "code", label: "Код", placeholder: "CAM-4D" },
    { name: "manufacturer", label: "Производитель", placeholder: "Hikvision" },
    { name: "model_name", label: "Модель", placeholder: "DS-2CD2143G2-I" },
    { name: "unit", label: "Ед. изм.", required: true, placeholder: "шт" },
    { name: "currency", label: "Валюта", type: "select", required: true, options: currencies },
    { name: "price", label: "Цена продажи", type: "money", perm: "finance.view" },
    { name: "buy_price", label: "Закупочная цена", type: "money", perm: "fin.prices" },
    { name: "book_price", label: "Книжная цена", type: "money", perm: "fin.prices" },
    { name: "pack_qty", label: "Количество в упаковке", type: "money" },
    { name: "pack_unit", label: "Единица упаковки" },
    { name: "pack_basis", label: "Основание коэффициента упаковки", wide: true },
    { name: "suppliers", label: "Поставщики", type: "textarea" },
    { name: "specs", label: "Характеристики", type: "textarea" },
    {
      name: "serial_tracking",
      label: "Учёт по серийным номерам",
      type: "checkbox",
      hint: "Каждая единица на складе — со своим серийным номером.",
    },
  ],
  defaults: () => ({ unit: "шт", currency: "KGS" }),
};
