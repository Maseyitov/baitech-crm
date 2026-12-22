import { Link } from "react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { dxCard, spotlightMove, useCountUp } from "@/shared/lib/motion";
import { Reveal } from "@/shared/ui";

export interface Kpi {
  label: string;
  value: number | undefined;
  icon: LucideIcon;
  to: string;
  /** Красная плитка, если значение больше нуля. */
  alert?: boolean;
}

function Tile({ kpi, index }: { kpi: Kpi; index: number }) {
  const v = useCountUp(kpi.value);
  const hot = kpi.alert && !!kpi.value;
  const Icon = kpi.icon;
  return (
    <Reveal index={index}>
      <Link
        to={kpi.to}
        onPointerMove={spotlightMove}
        className={cn(dxCard(true), "group flex h-full flex-col gap-0.5 px-4.5 py-4")}
      >
        <span
          className={cn(
            "mb-2 grid size-[34px] place-items-center rounded-[10px] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-8",
            hot
              ? "animate-[dx-warn_2.4s_ease-in-out_infinite] bg-bad/12 text-bad"
              : "bg-green/12 text-green",
          )}
        >
          <Icon size={18} />
        </span>
        <b
          className={cn(
            "font-head text-[32px] leading-[1.05] font-bold tracking-[-0.02em] tabular-nums",
            hot ? "text-bad" : "text-ink",
          )}
        >
          {v ?? "—"}
        </b>
        <span className="text-[13px] text-muted">{kpi.label}</span>
      </Link>
    </Reveal>
  );
}

/** Плитки показателей, как dx-kpis у бэкенда. Плитки без данных (нет прав) не показываются;
 * пока данные грузятся (loading), видны все плитки с прочерком. */
export function Kpis({ items, loading }: { items: Kpi[]; loading?: boolean }) {
  const shown = items.filter((k) => loading || k.value !== undefined);
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3",
        shown.length % 3 === 0 && "md:grid-cols-3",
        shown.length === 6 && "2xl:grid-cols-6",
        shown.length === 4 && "lg:grid-cols-4",
        shown.length === 5 && "md:grid-cols-5",
      )}
    >
      {shown.map((k, i) => (
        <Tile key={k.label} kpi={k} index={i} />
      ))}
    </div>
  );
}
