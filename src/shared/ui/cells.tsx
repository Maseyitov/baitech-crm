import dayjs from "dayjs";
import { Check, Minus } from "lucide-react";
import { currencySign, formatMoney } from "@/shared/lib/money";

/** Ячейки таблиц: деньги, даты, флажки, текст с подписью. */
export function Money({
  value,
  currency,
}: {
  value: string | number | null | undefined;
  currency?: string;
}) {
  return (
    <span className="whitespace-nowrap tabular-nums">
      {formatMoney(value, currencySign(currency))}
    </span>
  );
}

export function DateText({ value, time }: { value: string | null | undefined; time?: boolean }) {
  if (!value) return <span className="text-muted">—</span>;
  return (
    <span className="whitespace-nowrap tabular-nums">
      {dayjs(value).format(time ? "DD.MM.YYYY HH:mm" : "DD.MM.YYYY")}
    </span>
  );
}

export function Flag({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      title={`${label}: ${on ? "есть" : "нет"}`}
      className={
        on
          ? "inline-flex items-center gap-0.5 rounded-md bg-ok-soft px-1.5 py-0.5 text-xs text-ok"
          : "inline-flex items-center gap-0.5 rounded-md bg-surface2 px-1.5 py-0.5 text-xs text-muted"
      }
    >
      {on ? <Check size={12} /> : <Minus size={12} />}
      {label}
    </span>
  );
}

export function Text({ value, sub }: { value: string | null | undefined; sub?: string | null }) {
  return (
    <div className="min-w-0">
      {value ? (
        <span className="block max-w-72 font-medium">{value}</span>
      ) : (
        <span className="text-muted">—</span>
      )}
      {sub && <div className="max-w-80 truncate text-[12.5px] text-muted">{sub}</div>}
    </div>
  );
}

/** Срок: просроченный (и не закрытый) — красным. */
export function DueDate({ value, done }: { value: string | null | undefined; done?: boolean }) {
  if (!value) return <span className="text-muted">—</span>;
  const overdue = !done && dayjs(value).isBefore(dayjs(), "day");
  return (
    <span
      className={overdue ? "font-medium whitespace-nowrap text-bad" : "whitespace-nowrap"}
      title={overdue ? "Срок прошёл" : undefined}
    >
      {dayjs(value).format("DD.MM.YYYY")}
    </span>
  );
}
