import type { SelectHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "min-h-10 w-full cursor-pointer rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none focus:border-green focus:ring-3 focus:ring-green/15 disabled:cursor-not-allowed disabled:bg-surface2 aria-invalid:border-bad",
        className,
      )}
      {...props}
    />
  );
}
