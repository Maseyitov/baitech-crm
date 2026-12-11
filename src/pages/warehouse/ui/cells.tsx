import dayjs from "dayjs";
import { labelOf, type Option } from "@/entities/meta";
import type { Asset } from "@/entities/stock";
import { Badge, DateText, type BadgeTone } from "@/shared/ui";

export function ToneBadge({
  options,
  tones,
  code,
}: {
  options: Option[];
  tones: Record<string, BadgeTone>;
  code: string;
}) {
  return <Badge tone={tones[code] ?? "neutral"}>{labelOf(options, code)}</Badge>;
}

/** Срок возврата выданного инструмента; просроченный — красным. */
export function ReturnDate({ a }: { a: Asset }) {
  if (!a.return_on) return <span className="text-muted">—</span>;
  const overdue = a.status === "issued" && dayjs(a.return_on).isBefore(dayjs(), "day");
  return (
    <span
      className={overdue ? "font-medium text-bad" : undefined}
      title={overdue ? "Просрочен" : ""}
    >
      <DateText value={a.return_on} />
    </span>
  );
}

/** Период «с — по» из двух дат. */
export function Period({ from, to }: { from: string | null; to: string | null }) {
  if (!from && !to) return <span className="text-muted">—</span>;
  return (
    <span className="whitespace-nowrap">
      <DateText value={from} /> — <DateText value={to} />
    </span>
  );
}
