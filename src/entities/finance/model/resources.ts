import { crudApi, type Decimal } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";

type Input<T> = Partial<Omit<T, "id" | "created_by" | "created_at">>;

/** Расход по объекту. Права: fin.expenses. */
export interface Expense {
  id: number;
  category: string;
  kind: string;
  counterparty: string;
  amount: Decimal;
  currency: string;
  spent_on: string;
  note: string;
  basis: string;
  paid_amount: Decimal | null;
  paid_on: string | null;
  project: number;
  created_by: number | null;
}

/** Оплата или поступление от заказчика. Права: fin.payments. */
export interface Payment {
  id: number;
  kind: string;
  amount: Decimal;
  currency: string;
  paid_on: string;
  basis: string;
  note: string;
  project: number;
  contract: number | null;
  created_by: number | null;
}

/** Акт выполненных работ. Права: fin.docs. */
export interface Act {
  id: number;
  form: string;
  number: string;
  period: string;
  amount: Decimal;
  retention: Decimal;
  acted_on: string | null;
  remarks: string;
  status: string;
  accept_source: string;
  over_basis: string;
  created_at: string;
  project: number;
  contract: number | null;
  created_by: number | null;
}

/** Строка акта: объём по строке сметы. */
export interface ActLine {
  id: number;
  qty: Decimal;
  act: number;
  line: number;
}

/** Комментарий к акту: только чтение и создание. */
export interface ActComment {
  id: number;
  text: string;
  at: string;
  act: number;
  author: number | null;
}

/** Пакет документов на оплату. Права: fin.docs. */
export interface PayKit {
  id: number;
  title: string;
  has_act: boolean;
  has_invoice: boolean;
  has_ks: boolean;
  has_photo: boolean;
  required: string;
  prepared: string;
  signed_docs: string;
  handed: string;
  missing: string;
  ready_on: string | null;
  order_sent_on: string | null;
  paid_on: string | null;
  paid_source: string;
  status: string;
  project: number;
  act: number | null;
}

/** Вознаграждение участника объекта. Права: fin.rewards. */
export interface Reward {
  id: number;
  role: string;
  kind: string;
  base: string;
  /** В Swagger пример null, формат списка не описан — форма поле не трогает. */
  cats: unknown;
  rate: Decimal | null;
  fixed: Decimal | null;
  limit: Decimal | null;
  cond: string;
  basis_note: string;
  status: string;
  project: number;
  user: number;
  approved_by: number | null;
}

export interface RewardPayout {
  id: number;
  amount: Decimal;
  paid_on: string;
  reward: number;
}

/** Финансовый срез при закрытии объекта. Только чтение, право fin.profit. */
export interface FinSnapshot {
  id: number;
  ver: number;
  at: string;
  revenue: Decimal;
  costs: Decimal;
  rewards: Decimal;
  profit: Decimal;
  cash: Decimal;
  project: number;
  by: number | null;
}

export const expenseQueries = crudQueries(
  "expenses",
  crudApi<Expense, Input<Expense>>("/expenses/"),
);
export const paymentQueries = crudQueries(
  "payments",
  crudApi<Payment, Input<Payment>>("/payments/"),
);
export const actQueries = crudQueries("acts", crudApi<Act, Input<Act>>("/acts/"));
export const actLineQueries = crudQueries(
  "act-lines",
  crudApi<ActLine, Input<ActLine>>("/act-lines/"),
);
export const actCommentQueries = crudQueries(
  "act-comments",
  crudApi<ActComment, { text: string; act: number }>("/act-comments/"),
);
export const payKitQueries = crudQueries("pay-kits", crudApi<PayKit, Input<PayKit>>("/pay-kits/"));
export const rewardQueries = crudQueries("rewards", crudApi<Reward, Input<Reward>>("/rewards/"));
export const rewardPayoutQueries = crudQueries(
  "reward-payouts",
  crudApi<RewardPayout, Input<RewardPayout>>("/reward-payouts/"),
);
export const finSnapshotQueries = crudQueries(
  "fin-snapshots",
  crudApi<FinSnapshot, Record<string, never>>("/fin-snapshots/"),
);
