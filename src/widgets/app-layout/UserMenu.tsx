import { NavLink } from "react-router";
import { useMe } from "@/entities/session";
import { cn } from "@/shared/lib/cn";
import { firstName } from "@/shared/lib/person";
import { Avatar } from "@/shared/ui";

/** Кнопка пользователя в шапке: сразу ведёт в профиль (выход — там же, с подтверждением). */
export function UserMenu() {
  const { data: user } = useMe();
  if (!user) return null;

  return (
    <NavLink
      to="/profile"
      title="Мой профиль"
      aria-label={`Мой профиль: ${user.full_name}`}
      className={({ isActive }) =>
        cn(
          "flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface py-1 pr-1 pl-1 transition-colors hover:bg-surface2 sm:pr-3",
          isActive && "border-green/50 bg-surface2",
        )
      }
    >
      <Avatar name={user.full_name} seed={user.id} />
      <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
        {firstName(user.full_name)}
      </span>
    </NavLink>
  );
}
