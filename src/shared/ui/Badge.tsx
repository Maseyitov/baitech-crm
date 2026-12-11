import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[12.5px] font-medium",
  {
    variants: {
      tone: {
        neutral: "border-line bg-surface2 text-muted",
        ok: "border-[#b5ddc3] bg-ok-soft text-ok",
        warn: "border-[#e8cf98] bg-warn-soft text-warn",
        bad: "border-[#edb9b3] bg-bad-soft text-bad",
        info: "border-[#bcd3e8] bg-info-soft text-info",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export type BadgeTone = "neutral" | "ok" | "warn" | "bad" | "info";

export function Badge({
  tone,
  children,
}: VariantProps<typeof badgeVariants> & { children: ReactNode }) {
  return <span className={badgeVariants({ tone })}>{children}</span>;
}
