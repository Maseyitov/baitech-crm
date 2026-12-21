import { cn } from "@/shared/lib/cn";
import { Money } from "@/shared/ui";

/** Плитка итога «0 · Подпись» как .kpi у бэкенда. */
export function Kpi({
  value,
  label,
  tone,
}: {
  /** null — итог неизвестен (не загрузилось): прочерк вместо ложного нуля. */
  value: number | null;
  label: string;
  tone?: "ok" | "bad";
}) {
  return (
    <div className="flex min-w-0 flex-[1_1_40%] flex-wrap items-center gap-x-3 gap-y-1 rounded-card border border-line bg-surface p-3.5 shadow-card max-sm:flex-col max-sm:items-start max-sm:p-3 sm:flex-[1_1_180px]">
      <b
        className={cn(
          "font-head text-[24px] leading-[1.1] font-[650] tabular-nums max-sm:text-[18px]",
          value !== null && tone === "ok" && "text-ok",
          value !== null && tone === "bad" && "text-bad",
          value === null && "text-muted",
        )}
      >
        {value === null ? "—" : <Money value={value} />}
      </b>
      <span className="text-[13px] text-muted">{label}</span>
    </div>
  );
}
