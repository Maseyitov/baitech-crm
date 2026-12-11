import { Link } from "react-router";
import dayjs from "dayjs";
import { Check, Minus } from "lucide-react";
import { labelOf, type Option } from "@/entities/meta";
import { statusTone, type Expense } from "@/entities/finance";
import { compareMoney, currencySign, formatMoney } from "@/shared/lib/money";
import { Badge } from "@/shared/ui";

/** Пока нет раздела «Объекты», показываем номер объекта ссылкой на его карточку. */
export function ProjectLink({ id }: { id: number | null | undefined }) {
  if (!id) return <span className="text-muted">—</span>;
  return (
    <Link
      to={`/projects/${id}`}
      onClick={(e) => e.stopPropagation()}
      className="whitespace-nowrap text-navy hover:text-green"
    >
      Объект №{id}
    </Link>
  );
}

export function Money({
  value,
  currency,
}: {
  value: string | null | undefined;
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

export function Status({ options, code }: { options: Option[]; code: string }) {
  return <Badge tone={statusTone[code] ?? "neutral"}>{labelOf(options, code)}</Badge>;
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
      {value ? <span className="font-medium">{value}</span> : <span className="text-muted">—</span>}
      {sub && <div className="max-w-80 truncate text-[12.5px] text-muted">{sub}</div>}
    </div>
  );
}

/** Оплата расхода: не оплачен, частично или полностью (сравнение без float). */
export function PaidState({ e }: { e: Expense }) {
  if (!e.paid_amount || compareMoney(e.paid_amount, "0") <= 0)
    return <Badge tone="warn">Не оплачен</Badge>;
  if (compareMoney(e.paid_amount, e.amount) < 0)
    return (
      <span className="space-y-0.5">
        <Badge tone="info">Частично</Badge>
        <span className="block text-[12.5px] text-muted">
          <Money value={e.paid_amount} currency={e.currency} />
        </span>
      </span>
    );
  return (
    <span className="space-y-0.5">
      <Badge tone="ok">Оплачен</Badge>
      {e.paid_on && (
        <span className="block text-[12.5px] text-muted">
          <DateText value={e.paid_on} />
        </span>
      )}
    </span>
  );
}
