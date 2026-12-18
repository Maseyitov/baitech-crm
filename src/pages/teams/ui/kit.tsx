import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui";

/** Раскрывающаяся форма «+ …» как details.addbox у бэкенда. */
export function AddBox({
  label,
  primary,
  submit = "Добавить",
  onSubmit,
  pending,
  children,
  className,
}: {
  label: string;
  primary?: boolean;
  submit?: string;
  /** Возвращает true, если форму можно закрыть. */
  onSubmit: () => Promise<boolean> | boolean;
  pending?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (await onSubmit()) setOpen(false);
  };
  return (
    <div className={cn("min-w-0", open && "basis-full", className)}>
      <Button
        type="button"
        size="sm"
        variant={primary ? "primary" : "secondary"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {label}
      </Button>
      {open && (
        <form
          onSubmit={send}
          className="mt-2 grid max-w-xl gap-3 rounded-card border border-line bg-surface2/60 p-3.5"
        >
          {children}
          <div>
            <Button type="submit" size="sm" variant="primary" disabled={pending}>
              {submit}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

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
