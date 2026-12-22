import { useQuery } from "@tanstack/react-query";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/ru";
import type { Expense, Payment } from "@/entities/finance";
import { api, type Paginated } from "@/shared/api";

/** Сумма строкой ("1250000.00") → число; мусор считается нулём. */
export const num = (v: string | number | null | undefined) => {
  const n = typeof v === "number" ? v : parseFloat(v ?? "");
  return Number.isFinite(n) ? n : 0;
};

const PAGE = 200;
const MAX_PAGES = 15;

/**
 * Записи списка, отсортированные по дате от новых к старым, пока дата не старше `from`.
 * Сервер не фильтрует по дате, поэтому листаем страницы и останавливаемся на первой старой записи.
 */
async function fetchSince<T>(path: string, dateKey: keyof T, from: string) {
  const out: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data } = await api.get<Paginated<T>>(path, {
      params: { ordering: `-${String(dateKey)}`, page, page_size: PAGE },
    });
    for (const row of data.results) {
      const d = String(row[dateKey] ?? "");
      if (d && d < from) return out;
      out.push(row);
    }
    if (!data.next) break;
  }
  return out;
}

export type Period = "month" | "quarter" | "year";

const startOf = (d: Dayjs, p: Period) =>
  p === "quarter" ? d.month(Math.floor(d.month() / 3) * 3).startOf("month") : d.startOf(p);

/** Начало текущего и прошлого периода (для сравнения «больше / меньше, чем в …»). */
export function periodBounds(p: Period, now = dayjs()) {
  const cur = startOf(now, p);
  const step = p === "quarter" ? 3 : 1;
  const prev = cur.subtract(step, p === "quarter" ? "month" : p);
  return { cur, prev };
}

/** Валюта, в которой считаем общие суммы. Остальные валюты не смешиваем, а показываем отдельно. */
export const BASE_CURRENCY = "KGS";

export interface MoneyFlow {
  /** 6 последних месяцев: подпись, пришло, потратили. */
  months: { key: string; label: string; income: number; spent: number }[];
  /** Итоги текущего и прошлого периода. */
  income: number;
  spent: number;
  prevIncome: number;
  /** Расходы текущего периода по статьям, от больших к меньшим. */
  byCategory: { code: string; amount: number }[];
  /** Есть суммы в других валютах — они в итоги не вошли. */
  otherCurrency: boolean;
}

/** Поступления и расходы компании по месяцам (по датам оплаты и расхода). */
export function useMoneyFlow(enabled: boolean, period: Period) {
  const now = dayjs();
  // Данные за прошлый год нужны, чтобы сравнить год с прошлым.
  const from = now.subtract(1, "year").startOf("year").format("YYYY-MM-DD");
  const payments = useQuery({
    queryKey: ["dashboard", "payments", from],
    queryFn: () => fetchSince<Payment>("/payments/", "paid_on", from),
    enabled,
    staleTime: 60_000,
  });
  const expenses = useQuery({
    queryKey: ["dashboard", "expenses", from],
    queryFn: () => fetchSince<Expense>("/expenses/", "spent_on", from),
    enabled,
    staleTime: 60_000,
  });

  let flow: MoneyFlow | undefined;
  if (payments.data && expenses.data) {
    const base = (c: string) => !c || c === BASE_CURRENCY;
    const pays = payments.data.filter((p) => base(p.currency));
    const exps = expenses.data.filter((e) => base(e.currency));
    const { cur, prev } = periodBounds(period, now);
    const curFrom = cur.format("YYYY-MM-DD");
    const prevFrom = prev.format("YYYY-MM-DD");
    // Прошлый период сравниваем с тем же числом дней, что прошло в текущем.
    const prevTo = prev.add(now.diff(cur, "day"), "day").format("YYYY-MM-DD");
    const sum = <T>(rows: T[], amount: (r: T) => string, pick: (r: T) => boolean) =>
      rows.reduce((a, r) => (pick(r) ? a + num(amount(r)) : a), 0);

    const months = Array.from({ length: 6 }, (_, i) => {
      const m = now.subtract(5 - i, "month").locale("ru");
      const key = m.format("YYYY-MM");
      return {
        key,
        label: m.format("MMM").replace(".", ""),
        income: sum(
          pays,
          (p) => p.amount,
          (p) => p.paid_on?.startsWith(key),
        ),
        spent: sum(
          exps,
          (e) => e.amount,
          (e) => e.spent_on?.startsWith(key),
        ),
      };
    });

    const cats = new Map<string, number>();
    for (const e of exps)
      if (e.spent_on >= curFrom)
        cats.set(e.category || "other", (cats.get(e.category || "other") ?? 0) + num(e.amount));

    flow = {
      months,
      income: sum(
        pays,
        (p) => p.amount,
        (p) => p.paid_on >= curFrom,
      ),
      spent: sum(
        exps,
        (e) => e.amount,
        (e) => e.spent_on >= curFrom,
      ),
      prevIncome: sum(
        pays,
        (p) => p.amount,
        (p) => p.paid_on >= prevFrom && p.paid_on <= prevTo,
      ),
      byCategory: [...cats]
        .map(([code, amount]) => ({ code, amount }))
        .filter((c) => c.amount > 0)
        .sort((a, b) => b.amount - a.amount),
      otherCurrency: payments.data.length !== pays.length || expenses.data.length !== exps.length,
    };
  }

  return {
    flow,
    isLoading: payments.isLoading || expenses.isLoading,
    error: payments.error ?? expenses.error,
    refetch: () => {
      void payments.refetch();
      void expenses.refetch();
    },
  };
}

/** Короткая сумма: 6 800 000 → «6,8 млн», 45 000 → «45 тыс». */
export function shortMoney(v: number) {
  const a = Math.abs(v);
  const sign = v < 0 ? "−" : "";
  const fmt = (x: number, d: number) =>
    x.toLocaleString("ru-RU", { maximumFractionDigits: d, minimumFractionDigits: 0 });
  if (a >= 1e9) return `${sign}${fmt(a / 1e9, 1)} млрд`;
  if (a >= 1e6) return `${sign}${fmt(a / 1e6, 1)} млн`;
  if (a >= 1e3) return `${sign}${fmt(a / 1e3, 0)} тыс`;
  return `${sign}${fmt(a, 0)}`;
}
