import type React from "react";
import { cn } from "@/shared/lib/cn";

/** Кольцо готовности: процент или прочерк, если посчитать нельзя. */
export function Ring({
  value,
  size = 76,
  label,
  className,
}: {
  value: number | null | undefined;
  size?: number;
  label?: string;
  className?: string;
}) {
  const r = size / 2 - 6;
  const c = 2 * Math.PI * r;
  const v = value == null ? null : Math.max(0, Math.min(100, value));
  const text = v == null ? "—" : `${Math.round(v)}%`;
  return (
    <div className={cn("flex flex-none flex-col items-center gap-1", className)}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${label ?? "Готовность"}: ${text}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={7}
          className="stroke-track"
        />
        {v != null && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={`${(c * v) / 100} ${c}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className="ring-draw stroke-green"
            style={{ "--c": c } as React.CSSProperties}
          />
        )}
        <text
          x="50%"
          y="50%"
          dy=".35em"
          textAnchor="middle"
          className="fill-navy font-head text-[15px] font-bold"
        >
          {text}
        </text>
      </svg>
      {label && <span className="text-xs text-muted">{label}</span>}
    </div>
  );
}
