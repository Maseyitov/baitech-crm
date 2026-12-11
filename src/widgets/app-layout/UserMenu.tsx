import { DropdownMenu } from "radix-ui";
import { Link } from "react-router";
import { LogOut, UserRound } from "lucide-react";
import { useMe } from "@/entities/session";
import { labelOf, useMeta } from "@/entities/meta";
import { useLogout } from "@/features/auth";
import { Avatar } from "@/shared/ui";

const item =
  "flex cursor-pointer items-center gap-2.5 rounded-ctl px-2.5 py-2 text-sm outline-none data-highlighted:bg-surface2";

export function UserMenu() {
  const { data: user } = useMe();
  const { data: meta } = useMeta();
  const logout = useLogout();
  if (!user) return null;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface py-1 pr-3 pl-1 hover:bg-surface2">
        <Avatar name={user.full_name} />
        <span className="hidden max-w-48 truncate text-sm font-medium sm:block">
          {user.full_name}
        </span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          className="z-50 min-w-56 rounded-card border border-line bg-surface p-1.5 shadow-card"
        >
          <div className="px-2.5 py-2">
            <div className="truncate text-sm font-semibold">{user.full_name}</div>
            <div className="truncate text-xs text-muted">{labelOf(meta?.roles, user.role)}</div>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          <DropdownMenu.Item asChild className={item}>
            <Link to="/profile">
              <UserRound size={18} /> Профиль
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={`${item} text-bad`} onSelect={logout}>
            <LogOut size={18} /> Выйти
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
