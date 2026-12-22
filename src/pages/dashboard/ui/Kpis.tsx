import { Link } from "react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { dxCard, spotlightMove, useCountUp } from "@/shared/lib/motion";
import { Reveal } from "@/shared/ui";

export interface Kpi {
  label: string;
  /** Число (null — ещё грузится или посчитать нельзя: прочерк). */
  value: number | null;
  /** Как показать число, например «4,2 млн». */
  format?: (v: number) => string;
  icon: LucideIcon;
  /** Цвет значка: green, info, warn, bad. */
  tone: "green" | "info" | "warn" | "bad";
  /** Строка под подписью. */
  note?: string;
  noteTone?: "ok" | "warn" | "bad" | "muted";
  to: string;
}

const ICON = {
  green: "bg-green/12 text-green",
  info: "bg-info-soft text-info-ink",
  warn: "bg-warn-soft text-warn-ink",
  bad: "bg-bad-soft text-bad",
};
const NOTE = { ok: "text-ok", warn: "text-warn-ink", bad: "text-bad", muted: "text-muted" };

function Tile({ kpi, index }: { kpi: Kpi; index: number }) {
  const counted = useCountUp(kpi.format ? undefined : (kpi.value ?? undefined));
  const Icon = kpi.icon;
  const shown =
    kpi.value === null ? "—" : kpi.format ? kpi.format(kpi.value) : (counted ?? kpi.value);
  return (
    <Reveal index={index}>
      <Link
        to={kpi.to}
        onPointerMove={spotlightMove}
        className={cn(dxCard(true), "group flex h-full flex-col px-4 py-3.5")}
      >
        <span
          className={cn(
            "mb-2.5 grid size-[34px] place-items-center rounded-[11px] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-8",
            ICON[kpi.tone],
          )}
        >
          <Icon size={17} />
        </span>
        <b
          className={cn(
            "font-head text-[24px] leading-[1.1] font-bold tracking-[-0.02em] tabular-nums",
            kpi.tone === "bad" && kpi.value ? "text-bad" : "text-ink",
          )}
        >
          {shown}
        </b>
        <span className="text-[12.5px] leading-snug text-muted">{kpi.label}</span>
        {kpi.note && (
          <span className={cn("mt-1 text-[12px] font-semibold", NOTE[kpi.noteTone ?? "muted"])}>
            {kpi.note}
          </span>
        )}
      </Link>
    </Reveal>
  );
}

/** Карточки под шапкой. Карточки без права не передаются вовсе. */
export function Kpis({ items }: { items: Kpi[] }) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3",
        items.length === 3 && "md:grid-cols-3",
        items.length >= 4 && "lg:grid-cols-4",
      )}
    >
      {items.map((k, i) => (
        <Tile key={k.label} kpi={k} index={i} />
      ))}
    </div>
  );
}
