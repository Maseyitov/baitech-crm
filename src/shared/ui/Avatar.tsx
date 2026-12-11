import { cn } from "@/shared/lib/cn";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid size-8 flex-none place-items-center rounded-full bg-navy text-[13px] font-semibold text-white",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
