import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";
import { DateInput } from "./DateInput";

const fieldClass =
  "min-h-10 w-full rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none placeholder:text-muted/70 focus:border-green aria-invalid:border-bad";

/** Поле ввода; даты и дата-время — со своим календарём в стиле сайта. */
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, type, ...props }, ref) {
    if (type === "date" || type === "datetime-local")
      return (
        <DateInput
          ref={ref}
          type={type as "date" | "datetime-local"}
          className={className}
          {...props}
        />
      );
    return <input ref={ref} type={type} className={cn(fieldClass, className)} {...props} />;
  },
);
