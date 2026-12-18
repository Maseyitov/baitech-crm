import type { Delivery, Purchase, SupplyRequest } from "@/entities/supply";
import { addQty, compareQty, subQty } from "@/shared/lib/qty";
import type { BadgeTone } from "@/shared/ui";

/** Ход заявки: заявлено → заказано → отгружено → принято. */
export type StatusKey = "review" | "buy" | "ordered" | "transit" | "short" | "done" | "cancelled";

export const STATUSES: { key: StatusKey; label: string; tone: BadgeTone }[] = [
  { key: "review", label: "На согласовании", tone: "warn" },
  { key: "buy", label: "Нужна закупка", tone: "bad" },
  { key: "ordered", label: "Заказано, ждёт отгрузки", tone: "info" },
  { key: "transit", label: "В пути", tone: "info" },
  { key: "short", label: "Не хватает", tone: "bad" },
  { key: "done", label: "Принято", tone: "ok" },
  { key: "cancelled", label: "Отменена", tone: "neutral" },
];

export interface ReqRow {
  r: SupplyRequest;
  need: string;
  ordered: string;
  shipped: string;
  received: string;
  /** Сколько не хватает после приёмки; «0», пока ничего не принимали. */
  missing: string;
  status: StatusKey;
  purchases: Purchase[];
  deliveries: Delivery[];
}

const pos = (v: string) => compareQty(v, "0") > 0;

export function buildRows(
  requests: SupplyRequest[],
  purchases: Purchase[],
  deliveries: Delivery[],
): ReqRow[] {
  return requests.map((r) => {
    const ps = purchases.filter((p) => p.request === r.id);
    const ds = deliveries.filter((d) => d.request === r.id);
    const need = String(r.approved_qty ?? r.quantity);
    const ordered = addQty("0", ...ps.map((p) => p.quantity));
    const shipped = addQty("0", ...ds.map((d) => d.quantity));
    const accepted = ds.filter((d) => d.accepted_at);
    const received = addQty("0", ...accepted.map((d) => d.received ?? "0"));
    const left = subQty(need, received);
    const missing = r.approved && !r.cancelled && accepted.length && pos(left) ? left : "0";
    const status: StatusKey = r.cancelled
      ? "cancelled"
      : !r.approved
        ? "review"
        : !pos(left)
          ? "done"
          : ds.some((d) => !d.accepted_at)
            ? "transit"
            : compareQty(ordered, need) < 0
              ? accepted.length
                ? "short"
                : "buy"
              : accepted.length && compareQty(shipped, ordered) >= 0
                ? "short"
                : "ordered";
    return {
      r,
      need,
      ordered,
      shipped,
      received,
      missing,
      status,
      purchases: ps,
      deliveries: ds,
    };
  });
}

export type Quick = "" | "buy" | "transit" | "short";
export const QUICK: { key: Exclude<Quick, "">; label: string }[] = [
  { key: "buy", label: "Нужна закупка" },
  { key: "transit", label: "В пути" },
  { key: "short", label: "Не хватает" },
];
export const inQuick = (row: ReqRow, q: Quick) =>
  !q || (q === "short" ? pos(row.missing) : row.status === q);
