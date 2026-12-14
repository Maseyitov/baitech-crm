import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

const fieldClass =
  "min-h-10 w-full rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none placeholder:text-muted/70 focus:border-green focus:ring-3 focus:ring-green/15 aria-invalid:border-bad aria-invalid:focus:ring-bad/15";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(fieldClass, className)} {...props} />;
  },
);
