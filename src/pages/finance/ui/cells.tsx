import { labelOf, type Option } from "@/entities/meta";
import { statusTone, type Expense } from "@/entities/finance";
import { compareMoney } from "@/shared/lib/money";
import { Badge, DateText, Money } from "@/shared/ui";

export function Status({ options, code }: { options: Option[]; code: string }) {
  return <Badge tone={statusTone[code] ?? "neutral"}>{labelOf(options, code)}</Badge>;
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
