import { offerLineKinds, type OfferLine } from "@/entities/sales";
import { labelOf } from "@/entities/meta";
import { Money, Text } from "@/shared/ui";
import type { DictionaryConfig } from "@/widgets/dictionary";
import { formatQty } from "@/shared/lib/qty";

const qty = (v: string) => formatQty(v);

export const offerLineConfig: DictionaryConfig<OfferLine> = {
  noun: { one: "позиция", acc: "позицию" },
  editPerm: "sales.edit",
  defaultOrdering: "position",
  emptyTitle: "Позиций пока нет",
  formSize: "lg",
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
        <Text
          value={l.name}
          sub={[labelOf(offerLineKinds, l.kind), l.model_name].filter(Boolean).join(" · ")}
        />
      ),
    },
    {
      key: "qty",
      header: "Кол-во",
      className: "text-right tabular-nums whitespace-nowrap",
      cell: (l) => `${qty(l.qty)} ${l.unit}`,
    },
    {
      key: "price",
      header: "Цена",
      className: "text-right",
      cell: (l) => <Money value={l.price} />,
    },
    {
      key: "discount",
      header: "Скидка",
      className: "text-right",
      cell: (l) => (/[1-9]/.test(l.discount) ? qty(l.discount) : "—"),
    },
    {
      key: "cost",
      header: "Себест.",
      perm: "fin.prices",
      className: "text-right",
      cell: (l) => <Money value={l.cost} />,
    },
  ],
  fields: [
    { name: "position", label: "№ по порядку", type: "ref", required: true },
    { name: "kind", label: "Вид", type: "select", required: true, options: offerLineKinds },
    { name: "name", label: "Наименование", required: true, wide: true },
    { name: "model_name", label: "Модель" },
    { name: "unit", label: "Ед. изм.", required: true },
    { name: "qty", label: "Количество", type: "decimal", required: true },
    { name: "price", label: "Цена", type: "money", required: true },
    { name: "discount", label: "Скидка", type: "money" },
    { name: "cost", label: "Себестоимость", type: "money", perm: "fin.prices" },
  ],
  defaults: () => ({ kind: "goods", unit: "шт", discount: "0.00" }),
};
