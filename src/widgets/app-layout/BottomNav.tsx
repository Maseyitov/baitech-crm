import { NavLink } from "react-router";
import { Menu } from "lucide-react";
import { hasAnyPermission, hasPermission, useMe } from "@/entities/session";
import { useUnreadChat } from "@/entities/chat";
import { navGroups, type Section } from "@/shared/config/sections";
import { cn } from "@/shared/lib/cn";

const QUICK = ["/dashboard", "/projects", "/tasks", "/chats"];
const SHORT: Record<string, string> = { "/dashboard": "Главная", "/tasks": "Задачи" };

const cell =
  "flex min-h-14 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 px-0.5 py-1 text-[11.5px] text-muted transition-[color,transform] active:scale-95";

/** Нижняя панель на телефоне: главные разделы и кнопка меню, как у бэкенда. */
export function BottomNav({ onMenu }: { onMenu: () => void }) {
  const { data: me } = useMe();
  const unread = useUnreadChat();
  const items = navGroups
    .flatMap((g) => g.items)
    .filter((s: Section) => QUICK.includes(s.path))
    .filter(
      (s) => hasPermission(me, s.perm ?? []) && (!s.anyPerm || hasAnyPermission(me, s.anyPerm)),
    );
  return (
    <nav
      aria-label="Быстрые разделы"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden print:hidden"
    >
      {items.map(({ path, title, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) => cn(cell, "relative", isActive && "text-green")}
        >
          <Icon size={21} strokeWidth={1.8} />
          {SHORT[path] ?? title}
          {path === "/chats" && !!unread && (
            <span className="absolute top-1.5 left-1/2 ml-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-bad px-1 text-[10.5px] font-semibold text-white">
              {unread}
            </span>
          )}
        </NavLink>
      ))}
      <button type="button" onClick={onMenu} className={cell}>
        <Menu size={21} strokeWidth={1.8} />
        Меню
      </button>
    </nav>
  );
}
