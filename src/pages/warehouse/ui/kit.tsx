import type { ReactNode, RefObject } from "react";
import { NavLink } from "react-router";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui";

/** Кнопка справа над шапкой, как «+ Добавить» у бэкенда: ведёт к форме ниже. */
export function TopAdd({
  target,
  label = "+ Добавить",
  onClick,
}: {
  target?: RefObject<HTMLElement | null>;
  label?: string;
  onClick?: () => void;
}) {
  return (
    <div className="flex justify-end">
      <Button
        variant="primary"
        size="sm"
        onClick={() => {
          if (onClick) return onClick();
          const el = target?.current;
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
          el?.querySelector<HTMLElement>(
            "input:not([tabindex='-1']), select, textarea, button[aria-haspopup]",
          )?.focus({ preventScroll: true });
        }}
      >
        {label}
      </Button>
    </div>
  );
}

const chip = (on: boolean) =>
  cn(
    "inline-flex min-h-8 items-center rounded-full border px-3 text-[13px] transition-colors",
    on
      ? "border-chip-on bg-chip-on font-semibold text-chip-on-ink"
      : "border-line bg-surface text-ink hover:border-green",
  );

/** Пилюли-ссылки разделов (sup-chips у бэкенда). */
export function ChipNav({ items }: { items: { to: string; label: ReactNode; end?: boolean }[] }) {
  return (
    <nav className="flex flex-wrap gap-1.5" role="group">
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => chip(isActive)}>
          {i.label}
        </NavLink>
      ))}
    </nav>
  );
}

/** Пилюли-переключатели внутри карточки. */
export function ChipRow<K extends string>({
  items,
  value,
  onChange,
}: {
  items: [K, string][];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <div className="mb-3 flex flex-wrap gap-1.5" role="group">
      {items.map(([k, label]) => (
        <button
          key={k}
          type="button"
          aria-pressed={value === k}
          className={chip(value === k)}
          onClick={() => onChange(k)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
