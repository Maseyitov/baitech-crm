import { Link } from "react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/cn";

/** Счётчик: подпись, число и иконка; ведёт в нужный раздел. */
export function Stat({
  label,
  value,
  icon: Icon,
  to,
  bad,
}: {
  label: string;
  value: number | undefined;
  icon: LucideIcon;
  to: string;
  bad?: boolean;
}) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-3.5 shadow-card transition hover:-translate-y-0.5 hover:border-green"
    >
      <span className="min-w-0">
        <span className="block text-[13px] leading-tight text-muted">{label}</span>
        <b
          className={cn(
            "font-head text-[26px] leading-tight",
            bad && value ? "text-bad" : "text-ink",
          )}
        >
          {value ?? "—"}
        </b>
      </span>
      <span className="grid size-10 flex-none place-items-center rounded-xl bg-accent-soft text-navy max-xl:hidden">
        <Icon size={19} />
      </span>
    </Link>
  );
}
