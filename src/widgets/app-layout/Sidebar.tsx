import { NavLink } from "react-router";
import { hasAnyPermission, hasPermission, useMe } from "@/entities/session";
import { useUnreadChat } from "@/entities/chat";
import { navGroups, type Section } from "@/shared/config/sections";
import { cn } from "@/shared/lib/cn";
import logo from "@/shared/assets/logo-word-dark-bg.png";

function NavItem({
  path,
  title,
  icon: Icon,
  count,
  onNavigate,
}: Section & { count?: number; onNavigate?: () => void }) {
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
          {!!count && (
            <span className="ml-auto grid h-[19px] min-w-[19px] place-items-center rounded-full bg-bad px-1.5 text-[11.5px] font-semibold text-white">
              {count}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const unreadChat = useUnreadChat();
  const { data: me } = useMe();
  const visible = (s: Section) =>
    hasPermission(me, s.perm ?? []) && (!s.anyPerm || hasAnyPermission(me, s.anyPerm));
  // Группа без доступных пунктов не показывается вместе с заголовком.
  const groups = navGroups
    .map((g) => ({ ...g, items: g.items.filter(visible) }))
    .filter((g) => g.items.length > 0);
  return (
    <div className="flex h-full flex-col px-2.5 pt-3.5 pb-6">
      <div className="flex items-end gap-2 px-2.5 pt-2 pb-4">
        <img src={logo} alt="БАЙТЕХ" className="h-[22px]" />
        <small className="rounded bg-green px-1.5 py-0.5 font-head text-[11px] leading-tight font-bold tracking-[0.08em] text-white">
          CRM
        </small>
      </div>
      <nav className="flex-1 space-y-0.5" aria-label="Разделы">
        {groups.map((group) => (
          <div key={group.title}>
            <h5 className="mx-2.5 mt-3.5 mb-1 text-xs font-medium tracking-[0.02em] text-side-head">
              {group.title}
            </h5>
            {group.items.map((item) => (
              <NavItem
                key={item.path}
                {...item}
                count={item.path === "/chats" ? unreadChat : undefined}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>
    </div>
  );
}
