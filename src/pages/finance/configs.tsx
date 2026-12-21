import dayjs from "dayjs";
import {
  actForms,
  actStatuses,
  currencies,
  expenseCategories,
  expenseKinds,
  payKitStatuses,
  paymentKinds,
  rewardBases,
  rewardKinds,
  rewardStatuses,
  type Act,
  type Expense,
  type FinSnapshot,
  type PayKit,
  type Payment,
  type Reward,
} from "@/entities/finance";
import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { compareMoney } from "@/shared/lib/money";
import { Badge } from "@/shared/ui";
import type { DictionaryConfig, DictionaryField } from "@/widgets/dictionary";
import { ProjectLink, useProjectOptions } from "@/entities/project";
import { DateText, Flag, Money, Text } from "@/shared/ui";
import { PaidState, Status } from "./ui/cells";
import { ActDetails } from "./ui/ActDetails";
import { RewardDetails } from "./ui/RewardDetails";
import { formatQty } from "@/shared/lib/qty";

const today = () => dayjs().format("YYYY-MM-DD");

const project: DictionaryField = {
  name: "project",
  label: "Объект",
  type: "lookup",
  useOptions: useProjectOptions,
  required: true,
};
const currency: DictionaryField = {
  name: "currency",
  label: "Валюта",
  type: "select",
  required: true,
  options: currencies,
};

const projectColumn = <T extends { project: number }>() => ({
  key: "project",
  header: "Объект",
  sort: "project",
  cell: (r: T) => <ProjectLink id={r.project} />,
});

export const expenseConfig: DictionaryConfig<Expense> = {
  pick: "expense",
  noun: { one: "расход", acc: "расход" },
  editPerm: "fin.expenses",
  searchPlaceholder: "Контрагент или комментарий",
  defaultOrdering: "-spent_on",
  formSize: "lg",
  projectFilter: true,
  period: { field: "spent_on", label: "Дата" },
  filters: [
    { name: "category", all: "Все категории", options: expenseCategories },
    { name: "kind", all: "Все виды", options: expenseKinds },
    { name: "currency", all: "Все валюты", options: currencies },
  ],
  columns: [
    {
      key: "spent_on",
      header: "Дата",
      sort: "spent_on",
      cell: (e) => <DateText value={e.spent_on} />,
    },
    projectColumn<Expense>(),
    {
      key: "category",
      header: "Категория",
      cell: (e) => (
        <Text value={labelOf(expenseCategories, e.category)} sub={labelOf(expenseKinds, e.kind)} />
      ),
    },
    {
      key: "counterparty",
      header: "Контрагент",
      cell: (e) => <Text value={e.counterparty} sub={e.basis || e.note} />,
    },
    {
      key: "amount",
      header: "Сумма",
      sort: "amount",
      className: "text-right",
      cell: (e) => <Money value={e.amount} currency={e.currency} />,
    },
    { key: "paid", header: "Оплата", cell: (e) => <PaidState e={e} /> },
  ],
  fields: [
    project,
    { name: "spent_on", label: "Дата расхода", type: "date", required: true },
    {
      name: "category",
      label: "Категория",
      type: "select",
      required: true,
      options: expenseCategories,
    },
    { name: "kind", label: "Вид", type: "select", required: true, options: expenseKinds },
    { name: "counterparty", label: "Контрагент", placeholder: "ОсОО «ТехноСнаб»" },
    { name: "basis", label: "Основание", placeholder: "Накладная №455" },
    { name: "amount", label: "Сумма", type: "money", required: true, placeholder: "84000.00" },
    currency,
    { name: "paid_amount", label: "Оплачено", type: "money", placeholder: "0.00" },
    { name: "paid_on", label: "Дата оплаты", type: "date" },
    { name: "note", label: "Комментарий", type: "textarea" },
  ],
  defaults: () => ({ spent_on: today(), currency: "KGS" }),
};

export const paymentConfig: DictionaryConfig<Payment> = {
  pick: "payment",
  noun: { one: "поступление", acc: "поступление" },
  editPerm: "fin.payments",
  searchPlaceholder: "Основание или комментарий",
  defaultOrdering: "-paid_on",
  formSize: "lg",
  projectFilter: true,
  period: { field: "paid_on", label: "Дата" },
  filters: [
    { name: "kind", all: "Все виды", options: paymentKinds },
    { name: "currency", all: "Все валюты", options: currencies },
  ],
  columns: [
    {
      key: "paid_on",
      header: "Дата",
      sort: "paid_on",
      cell: (p) => <DateText value={p.paid_on} />,
    },
    projectColumn<Payment>(),
    {
      key: "kind",
      header: "Вид",
      cell: (p) => <Badge tone="info">{labelOf(paymentKinds, p.kind)}</Badge>,
    },
    { key: "basis", header: "Основание", cell: (p) => <Text value={p.basis} sub={p.note} /> },
    {
      key: "contract",
      header: "Договор",
      cell: (p) => (p.contract ? `№${p.contract}` : <span className="text-muted">—</span>),
    },
    {
      key: "amount",
      header: "Сумма",
      sort: "amount",
      className: "text-right",
      cell: (p) => <Money value={p.amount} currency={p.currency} />,
    },
  ],
  fields: [
    project,
    { name: "contract", label: "Договор №", type: "ref", hint: "Номер договора, если есть." },
    { name: "kind", label: "Вид", type: "select", required: true, options: paymentKinds },
    { name: "paid_on", label: "Дата", type: "date", required: true },
    { name: "amount", label: "Сумма", type: "money", required: true, placeholder: "500000.00" },
    currency,
    { name: "basis", label: "Основание", placeholder: "п/п №112", wide: true },
    { name: "note", label: "Комментарий", type: "textarea" },
  ],
  defaults: () => ({ paid_on: today(), currency: "KGS" }),
};

export const actConfig: DictionaryConfig<Act> = {
  pick: "act",
  noun: { one: "акт", acc: "акт" },
  editPerm: "fin.docs",
  searchPlaceholder: "Номер или период",
  defaultOrdering: "-acted_on",
  formSize: "lg",
  projectFilter: true,
  period: { field: "acted_on", label: "Дата акта" },
  filters: [
    { name: "status", all: "Все статусы", options: actStatuses },
    { name: "form", all: "Все формы", options: actForms },
  ],
  columns: [
    {
      key: "number",
      header: "Акт",
      sort: "number",
      cell: (a) => <Text value={`№ ${a.number}`} sub={labelOf(actForms, a.form)} />,
    },
    projectColumn<Act>(),
    { key: "period", header: "Период", cell: (a) => a.period || "—" },
    {
      key: "acted_on",
      header: "Дата",
      sort: "acted_on",
      cell: (a) => <DateText value={a.acted_on} />,
    },
    {
      key: "amount",
      header: "Сумма",
      sort: "amount",
      className: "text-right",
      cell: (a) => (
        <span>
          <Money value={a.amount} />
          {a.retention && compareMoney(a.retention, "0") > 0 && (
            <span className="block text-[12.5px] text-muted">
              удерж. <Money value={a.retention} />
            </span>
          )}
        </span>
      ),
    },
    {
      key: "status",
      header: "Статус",
      cell: (a) => <Status options={actStatuses} code={a.status} />,
    },
  ],
  fields: [
    project,
    { name: "contract", label: "Договор №", type: "ref" },
    { name: "form", label: "Форма", type: "select", required: true, options: actForms },
    { name: "number", label: "Номер", required: true, placeholder: "КП-2026-015" },
    { name: "period", label: "Период", placeholder: "Ноябрь 2026" },
    { name: "acted_on", label: "Дата акта", type: "date" },
    { name: "amount", label: "Сумма", type: "money", required: true },
    { name: "retention", label: "Удержание", type: "money", placeholder: "0.00" },
    { name: "status", label: "Статус", type: "select", required: true, options: actStatuses },
    { name: "accept_source", label: "Источник приёмки заказчиком" },
    { name: "over_basis", label: "Основание превышения сметного объёма", wide: true },
    { name: "remarks", label: "Замечания", type: "textarea" },
  ],
  defaults: () => ({ form: "avr", status: "draft", acted_on: today(), retention: "0.00" }),
  details: { title: (a) => `Акт № ${a.number}`, render: (a) => <ActDetails act={a} /> },
};

export const payKitConfig: DictionaryConfig<PayKit> = {
  pick: "kit",
  noun: { one: "пакет документов", acc: "пакет документов" },
  editPerm: "fin.docs",
  searchPlaceholder: "Название или источник оплаты",
  defaultOrdering: "-ready_on",
  formSize: "lg",
  projectFilter: true,
  period: { field: "ready_on", label: "Собран" },
  filters: [{ name: "status", all: "Все статусы", options: payKitStatuses }],
  columns: [
    { key: "title", header: "Пакет", cell: (k) => <Text value={k.title} sub={k.missing} /> },
    projectColumn<PayKit>(),
    {
      key: "docs",
      header: "Документы",
      cell: (k) => (
        <div className="flex flex-wrap gap-1">
          <Flag on={k.has_act} label="Акт" />
          <Flag on={k.has_invoice} label="Счёт" />
          <Flag on={k.has_ks} label="КС" />
          <Flag on={k.has_photo} label="Фото" />
        </div>
      ),
    },
    {
      key: "ready_on",
      header: "Собран",
      sort: "ready_on",
      cell: (k) => <DateText value={k.ready_on} />,
    },
    {
      key: "paid_on",
      header: "Оплачен",
      sort: "paid_on",
      cell: (k) => <DateText value={k.paid_on} />,
    },
    {
      key: "status",
      header: "Статус",
      cell: (k) => <Status options={payKitStatuses} code={k.status} />,
    },
  ],
  fields: [
    { name: "title", label: "Название", required: true, wide: true },
    project,
    { name: "act", label: "Акт №", type: "ref", hint: "Номер акта в системе, если есть." },
    { name: "has_act", label: "Акт", type: "checkbox" },
    { name: "has_invoice", label: "Счёт", type: "checkbox" },
    { name: "has_ks", label: "КС", type: "checkbox" },
    { name: "has_photo", label: "Фотоотчёт", type: "checkbox" },
    { name: "required", label: "Что требуется по договору", type: "textarea" },
    { name: "prepared", label: "Подготовлено" },
    { name: "signed_docs", label: "Подписано" },
    { name: "handed", label: "Передано" },
    { name: "missing", label: "Чего не хватает" },
    { name: "ready_on", label: "Дата сборки", type: "date" },
    { name: "order_sent_on", label: "Отправлен заказчику", type: "date" },
    { name: "paid_on", label: "Дата оплаты", type: "date" },
    { name: "paid_source", label: "Источник подтверждения оплаты" },
    { name: "status", label: "Статус", type: "select", required: true, options: payKitStatuses },
  ],
  defaults: () => ({ status: "draft" }),
};

const rewardTerms = (r: Reward) =>
  [r.fixed && <Money key="f" value={r.fixed} />, r.rate && `${formatQty(r.rate)} %`]
    .filter(Boolean)
    .map((x, i) => (
      <span key={i} className="block">
        {x}
      </span>
    ));

export const rewardConfig: DictionaryConfig<Reward> = {
  pick: "reward",
  noun: { one: "вознаграждение", acc: "вознаграждение" },
  editPerm: "fin.rewards",
  searchPlaceholder: "Роль или основание",
  defaultOrdering: "-id",
  formSize: "lg",
  projectFilter: true,
  filters: [
    { name: "status", all: "Все статусы", options: rewardStatuses },
    { name: "kind", all: "Все виды", options: rewardKinds },
    { name: "base", all: "Любая база", options: rewardBases },
  ],
  columns: [
    {
      key: "user",
      header: "Сотрудник",
      cell: (r) => (
        <span className="font-medium">
          <UserName id={r.user} />
        </span>
      ),
    },
    projectColumn<Reward>(),
    {
      key: "kind",
      header: "Вид",
      cell: (r) => <Text value={labelOf(rewardKinds, r.kind)} sub={labelOf(rewardBases, r.base)} />,
    },
    { key: "terms", header: "Ставка", className: "text-right", cell: rewardTerms },
    {
      key: "limit",
      header: "Лимит",
      className: "text-right",
      cell: (r) => <Money value={r.limit} />,
    },
    {
      key: "status",
      header: "Статус",
      cell: (r) => <Status options={rewardStatuses} code={r.status} />,
    },
  ],
  fields: [
    project,
    { name: "user", label: "Сотрудник", type: "user", required: true },
    { name: "role", label: "Роль на объекте", type: "select", required: true, options: "roles" },
    { name: "kind", label: "Вид", type: "select", required: true, options: rewardKinds },
    { name: "base", label: "База расчёта", type: "select", required: true, options: rewardBases },
    {
      name: "rate",
      label: "Процент",
      type: "decimal",
      placeholder: "35",
      hint: "Для процентных видов.",
    },
    { name: "fixed", label: "Фиксированная сумма", type: "money", placeholder: "10000.00" },
    { name: "limit", label: "Лимит", type: "money", placeholder: "50000.00" },
    { name: "status", label: "Статус", type: "select", required: true, options: rewardStatuses },
    { name: "approved_by", label: "Согласовал", type: "user" },
    { name: "basis_note", label: "Основание", wide: true },
    { name: "cond", label: "Условия начисления и выплаты", type: "textarea" },
  ],
  defaults: () => ({ status: "calc", kind: "fixed", base: "contract" }),
  details: {
    title: (r) => `Вознаграждение №${r.id}`,
    render: (r) => <RewardDetails reward={r} />,
  },
};

export const snapshotConfig: DictionaryConfig<FinSnapshot> = {
  noun: { one: "срез", acc: "срез" },
  defaultOrdering: "-at",
  projectFilter: true,
  emptyTitle: "Срезов пока нет",
  fields: [],
  columns: [
    projectColumn<FinSnapshot>(),
    { key: "ver", header: "Версия", sort: "ver", cell: (s) => `v${s.ver}` },
    { key: "at", header: "Когда", sort: "at", cell: (s) => <DateText value={s.at} time /> },
    { key: "by", header: "Кто", cell: (s) => <UserName id={s.by} /> },
    ...(["revenue", "costs", "rewards", "cash"] as const).map((k) => ({
      key: k,
      header: { revenue: "Выручка", costs: "Расходы", rewards: "Вознагр.", cash: "Деньги" }[k],
      className: "text-right",
      cell: (s: FinSnapshot) => <Money value={s[k]} />,
    })),
    {
      key: "profit",
      header: "Прибыль",
      sort: "profit",
      className: "text-right font-semibold",
      cell: (s) => (
        <span className={compareMoney(s.profit, "0") < 0 ? "text-bad" : "text-ok"}>
          <Money value={s.profit} />
        </span>
      ),
    },
  ],
};
