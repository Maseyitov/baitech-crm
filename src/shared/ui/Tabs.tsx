import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router";
import { cn } from "@/shared/lib/cn";

export function Tabs({
  items,
  className,
}: {
  items: { to: string; label: string; end?: boolean }[];
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  // Вкладок много — активная не должна прятаться за краем полосы.
  useEffect(() => {
    ref.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname]);
  return (
    <nav
      ref={ref}
      className={cn(
        "mb-4 flex [scrollbar-width:thin] gap-0.5 overflow-x-auto border-b border-line",
        className,
      )}
    >
      {items.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            cn(
              "border-b-3 border-transparent px-3.5 py-2.5 text-sm font-[550] whitespace-nowrap text-ink/85 transition-colors hover:text-navy",
              isActive && "border-green font-bold text-ink",
            )
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
