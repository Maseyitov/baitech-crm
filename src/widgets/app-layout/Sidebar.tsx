import { useState } from "react";
import { Link, useLocation } from "react-router";
import { ChevronDown } from "lucide-react";
import { hasAnyPermission, hasPermission, useMe } from "@/entities/session";
import { useUnreadChat } from "@/entities/chat";
import { isSectionActive, navGroups, type Section } from "@/shared/config/sections";
import { LangToggle } from "./LangToggle";
import { cn } from "@/shared/lib/cn";
import { isNewYearSeason } from "@/shared/lib/season";
import logo from "@/shared/assets/logo-word-dark-bg.png";

const NAV_KEY = "nav-groups";

function NavItem({
  section,
  active,
  count,
  onNavigate,
}: {
  section: Section;
  active: boolean;
  count?: number;
  onNavigate?: () => void;
}) {
  const { path, title, icon: Icon } = section;
  return (
    <Link
      to={path}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex min-h-[38px] items-center gap-2.5 rounded-ctl px-2.5 py-2 text-sm text-side-ink transition-[color,background-color,transform] hover:translate-x-0.5 hover:bg-navy-act hover:text-white",
        active &&
          "bg-linear-to-r from-glow/25 to-transparent to-85% text-white shadow-[inset_3px_0_0_var(--color-glow)]",
      )}
    >
      <Icon size={20} strokeWidth={1.8} className={cn("flex-none", active && "text-glow")} />
      {title}
      {!!count && (
        <span className="ml-auto grid h-[19px] min-w-[19px] place-items-center rounded-full bg-bad px-1.5 text-[11.5px] font-semibold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const unreadChat = useUnreadChat();
  const { data: me } = useMe();
  const { pathname } = useLocation();
  // Раскрытые группы меню запоминаются между визитами. Группа открытого раздела раскрывается
  // при переходе, но её можно свернуть вручную.
  const [opened, setOpened] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(NAV_KEY) ?? "{}") as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  const toggle = (title: string, value: boolean) =>
    setOpened((prev) => {
      const next = { ...prev, [title]: value };
      localStorage.setItem(NAV_KEY, JSON.stringify(next));
      return next;
    });
  const [seenPath, setSeenPath] = useState(pathname);
  const visible = (s: Section) =>
    hasPermission(me, s.perm ?? []) && (!s.anyPerm || hasAnyPermission(me, s.anyPerm));
  // Группа без доступных пунктов не показывается вместе с заголовком.
  const groups = navGroups
    .map((g) => ({ ...g, items: g.items.filter(visible) }))
    .filter((g) => g.items.length > 0);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    const current = groups.find((g) => g.items.some((it) => isSectionActive(it, pathname)));
    if (current && opened[current.title] === false)
      setOpened((prev) => ({ ...prev, [current.title]: true }));
  }
  return (
    <div className="flex h-full flex-col px-2.5 pt-3.5 pb-6">
      <div
        className={cn(
          "relative flex items-end gap-2 px-2.5 pt-2 pb-4",
          isNewYearSeason() && "ny-hat",
        )}
      >
        <Link
          to="/profile"
          onClick={onNavigate}
          aria-label="Мой профиль"
          title="Мой профиль"
          className="flex items-end gap-2 rounded-md transition-opacity hover:opacity-85"
        >
          <img src={logo} alt="БАЙТЕХ" className="h-[22px]" />
          <small className="rounded bg-green px-1.5 py-0.5 font-head text-[11px] leading-tight font-bold tracking-[0.08em] text-white">
            CRM
          </small>
        </Link>
      </div>
      <nav className="flex-1 space-y-1" aria-label="Разделы">
        {groups.map((group, i) => {
          const active = group.items.some((it) => isSectionActive(it, pathname));
          const open = opened[group.title] ?? (active || i === 0);
          return (
            <div key={group.title}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => toggle(group.title, !open)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left font-head text-[13.5px] font-bold tracking-[0.03em] text-glow transition-colors hover:bg-glow/10 hover:text-[#5ce8a6]"
              >
                {group.title}
                <ChevronDown
                  size={16}
                  strokeWidth={2}
                  className={cn("transition-transform duration-200", !open && "-rotate-90")}
                />
              </button>
              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-300",
                  open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                )}
              >
                <div className={cn("min-h-0 overflow-hidden", !open && "invisible")}>
                  {group.items.map((item) => (
                    <NavItem
                      key={item.path}
                      section={item}
                      active={isSectionActive(item, pathname)}
                      count={item.path === "/chats" ? unreadChat : undefined}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </nav>
      {/* На телефоне в шапке нет места — язык переключается здесь */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 px-2.5 pt-4 sm:hidden">
        <span className="text-[13px] text-side-ink/70">Язык</span>
        <LangToggle />
      </div>
    </div>
  );
}
