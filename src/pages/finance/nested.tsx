import type { ActLine, RewardPayout } from "@/entities/finance";
import type { DictionaryConfig } from "@/widgets/dictionary";
import dayjs from "dayjs";
import { DateText, Money } from "@/shared/ui";
import { formatQty } from "@/shared/lib/qty";

export const actLineConfig: DictionaryConfig<ActLine> = {
  noun: { one: "строка акта", acc: "строку" },
  editPerm: "fin.docs",
  defaultOrdering: "id",
  emptyTitle: "Строк пока нет",
  columns: [
    { key: "line", header: "Строка сметы", sort: "line", cell: (l) => `№${l.line}` },
    {
      key: "qty",
      header: "Объём",
      sort: "qty",
      className: "text-right tabular-nums",
      cell: (l) => formatQty(l.qty),
    },
  ],
  fields: [
    {
      name: "line",
      label: "Строка сметы №",
      type: "ref",
      required: true,
      hint: "Выбор из сметы появится с подключением раздела «Объекты».",
    },
    { name: "qty", label: "Объём", type: "decimal", required: true, placeholder: "10" },
  ],
};

export const payoutConfig: DictionaryConfig<RewardPayout> = {
  noun: { one: "выплата", acc: "выплату" },
  editPerm: "fin.rewards",
  defaultOrdering: "-paid_on",
  emptyTitle: "Выплат пока нет",
  columns: [
    {
      key: "paid_on",
      header: "Дата",
      sort: "paid_on",
      cell: (p) => <DateText value={p.paid_on} />,
    },
    {
      key: "amount",
      header: "Сумма",
      sort: "amount",
      className: "text-right",
      cell: (p) => <Money value={p.amount} />,
    },
  ],
  fields: [
    { name: "amount", label: "Сумма", type: "money", required: true, placeholder: "250000.00" },
    { name: "paid_on", label: "Дата выплаты", type: "date", required: true },
  ],
  defaults: () => ({ paid_on: dayjs().format("YYYY-MM-DD") }),
};
