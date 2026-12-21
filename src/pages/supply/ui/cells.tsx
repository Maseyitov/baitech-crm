import { requestState, shortage, type Delivery, type SupplyRequest } from "@/entities/supply";
import { compareQty, formatQty } from "@/shared/lib/qty";
import { Badge } from "@/shared/ui";

export function RequestState({ r }: { r: SupplyRequest }) {
  const s = requestState(r);
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

/** Состояние приёмки: в пути, принята полностью или с недостачей/браком. */
export function DeliveryState({ d }: { d: Delivery }) {
  if (!d.accepted_at) return <Badge tone="info">Ожидает приёмки</Badge>;
  const missing = shortage(d);
  const defect = d.defect && compareQty(d.defect, "0") > 0;
  if (compareQty(missing, "0") <= 0 && !defect) return <Badge tone="ok">Принята</Badge>;
  return (
    <span className="space-y-0.5">
      <Badge tone="warn">Принята с расхождением</Badge>
      <span className="block text-[12.5px] text-muted">
        {compareQty(missing, "0") > 0 && `не хватает ${formatQty(missing)}`}
        {compareQty(missing, "0") > 0 && defect && ", "}
        {defect && `брак ${formatQty(d.defect)}`}
      </span>
    </span>
  );
}
