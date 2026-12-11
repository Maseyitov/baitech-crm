import type { InputHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

const fieldClass =
  "min-h-10 w-full rounded-ctl border border-field bg-white px-2.5 py-2 text-[15px] outline-none placeholder:text-muted/70 focus:border-green focus:ring-3 focus:ring-green/15 aria-invalid:border-bad aria-invalid:focus:ring-bad/15";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldClass, className)} {...props} />;
}
