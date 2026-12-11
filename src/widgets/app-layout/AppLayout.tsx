import { Link, NavLink, Outlet } from "react-router";
import { LayoutDashboard, LogOut, Users, Handshake } from "lucide-react";
import { useMe } from "@/entities/session";
import { labelOf, useMeta } from "@/entities/meta";
import { useLogout } from "@/features/auth";
import { cn } from "@/shared/lib/cn";

const nav = [
  { to: "/clients", label: "Клиенты", icon: Users },
  { to: "/deals", label: "Сделки", icon: Handshake, soon: true },
  { to: "/dashboard", label: "Аналитика", icon: LayoutDashboard, soon: true },
];

export function AppLayout() {
  const logout = useLogout();
  const { data: user } = useMe();
  const { data: meta } = useMeta();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="px-5 py-5 text-lg font-semibold tracking-tight">
          Bai<span className="text-primary">Tech</span>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {nav.map(({ to, label, icon: Icon, soon }) =>
            soon ? (
              <span
                key={to}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400"
                title="Скоро"
              >
                <Icon size={18} /> {label}
              </span>
            ) : (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100",
                    isActive && "bg-primary/10 font-medium text-primary hover:bg-primary/10",
                  )
                }
              >
                <Icon size={18} /> {label}
              </NavLink>
            ),
          )}
        </nav>
        <Link to="/profile" className="mx-3 rounded-lg px-3 py-2 hover:bg-slate-100">
          <div className="truncate text-sm font-medium">{user?.full_name}</div>
          <div className="truncate text-xs text-slate-500">{labelOf(meta?.roles, user?.role)}</div>
        </Link>
        <button
          onClick={logout}
          className="m-3 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          <LogOut size={18} /> Выйти
        </button>
      </aside>
      <main className="min-w-0 flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
