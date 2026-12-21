import { cn } from "@/shared/lib/cn";

export function Avatar({ name, ext }: { name: string; ext?: boolean }) {
  return (
    <span
      className={cn(
        "grid size-9 flex-none place-items-center rounded-full font-bold text-white",
        ext ? "bg-[#6b7a8c]" : "bg-accent-line",
      )}
    >
      {(name || "?").slice(0, 1).toUpperCase()}
    </span>
  );
}
