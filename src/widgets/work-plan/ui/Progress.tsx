import type { PlanItem } from "@/entities/plan";
import { compareQty, formatQty } from "@/shared/lib/qty";

/** Объём: заявлено исполнителем и принято проверяющим из договорного. */
export function Progress({ item: i }: { item: PlanItem }) {
  if (!i.volume || compareQty(i.volume, "0") <= 0) return <span className="text-muted">—</span>;
  // Ширина полоски — только для картинки, расчёты денег и объёмов не через float.
  const pct = (v: string | null | undefined) =>
    Math.min(100, (Number(v ?? 0) / Number(i.volume)) * 100);
  return (
    <div className="min-w-36">
      <div className="relative h-1.5 overflow-hidden rounded-full bg-surface2">
        <div
          className="absolute inset-y-0 left-0 bg-info/40"
          style={{ width: `${pct(i.claimed)}%` }}
        />
        <div
          className="absolute inset-y-0 left-0 bg-green"
          style={{ width: `${pct(i.checked)}%` }}
        />
      </div>
      <div className="mt-1 text-[12.5px] whitespace-nowrap text-muted tabular-nums">
        принято {formatQty(i.checked)} из {formatQty(i.volume, i.unit)}
        {compareQty(i.claimed, i.checked) > 0 && ` · заявлено ${formatQty(i.claimed)}`}
      </div>
    </div>
  );
}
