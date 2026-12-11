import { NavLink } from "react-router";
import { usePermission } from "@/entities/session";
import { navGroups, type Section } from "@/shared/config/sections";
import { cn } from "@/shared/lib/cn";
import logo from "@/shared/assets/logo-word-dark-bg.png";

function NavItem({
  path,
  title,
  icon: Icon,
  perm,
  onNavigate,
}: Section & { onNavigate?: () => void }) {
  const allowed = usePermission(perm ?? []);
  if (!allowed) return null;
  return (
    <NavLink
      to={path}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group flex min-h-[38px] items-center gap-2.5 rounded-ctl px-2.5 py-2 text-sm text-side-ink transition-colors hover:bg-navy-act hover:text-white",
          isActive &&
            "bg-linear-to-r from-glow/25 to-transparent to-85% text-white shadow-[inset_3px_0_0_var(--color-glow)]",
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={20} strokeWidth={1.8} className={cn("flex-none", isActive && "text-glow")} />
          {title}
        </>
      )}
    </NavLink>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col px-2.5 pt-3.5 pb-6">
      <div className="flex items-end gap-2 px-2.5 pt-2 pb-4">
        <img src={logo} alt="БАЙТЕХ" className="h-[22px]" />
        <small className="rounded bg-green px-1.5 py-0.5 font-head text-[11px] leading-tight font-bold tracking-[0.08em] text-white">
          CRM
        </small>
      </div>
      <nav className="flex-1 space-y-0.5" aria-label="Разделы">
        {navGroups.map((group) => (
          <div key={group.title}>
            <h5 className="mx-2.5 mt-3.5 mb-1 text-xs font-medium tracking-[0.02em] text-side-head">
              {group.title}
            </h5>
            {group.items.map((item) => (
              <NavItem key={item.path} {...item} onNavigate={onNavigate} />
            ))}
          </div>
        ))}
      </nav>
    </div>
  );
}
