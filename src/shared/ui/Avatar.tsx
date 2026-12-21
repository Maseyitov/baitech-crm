import { cn } from "@/shared/lib/cn";
import { avatarColor } from "@/shared/lib/avatarColor";

const initials = (name: string) =>
  name
    .replace(/[«»"]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export function Avatar({
  name,
  seed,
  className,
}: {
  name: string;
  /** Если задан — аватар цветной (по id или имени), иначе синий. */
  seed?: string | number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      style={seed !== undefined ? { background: avatarColor(seed) } : undefined}
      className={cn(
        "inline-grid size-8 flex-none place-items-center rounded-full bg-navy text-[13px] font-semibold text-white",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
