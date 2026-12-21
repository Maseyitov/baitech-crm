import { DateText } from "@/shared/ui";

/** Период «с — по». */
export function Dates({ from, to }: { from: string | null; to: string | null }) {
  if (!from && !to) return <span className="text-muted">—</span>;
  return (
    <span className="whitespace-nowrap">
      <DateText value={from} /> — <DateText value={to} />
    </span>
  );
}
