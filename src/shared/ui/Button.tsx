import type { ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/cn";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-ctl border font-medium transition active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "border-[#038d4b] bg-linear-to-b from-[#07a65a] to-[#038d4b] text-white shadow-pri hover:from-[#059650] hover:to-[#027a41]",
        secondary: "border-line bg-surface text-ink hover:bg-surface2",
        navy: "border-navy bg-navy text-white hover:bg-navy-act",
        danger: "border-line bg-surface text-bad hover:bg-bad-soft",
        dangerSolid: "border-bad bg-bad text-white hover:bg-[#9f2a23]",
        ghost: "border-transparent bg-transparent text-ink hover:bg-surface2",
      },
      size: { sm: "min-h-8 px-2.5 text-[13px]", md: "min-h-10 px-3.5 text-sm" },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
