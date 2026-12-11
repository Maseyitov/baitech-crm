import type { ReactNode } from "react";
import { Link } from "react-router";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import type { LucideIcon } from "lucide-react";
import {
  AlarmClock,
  Building2,
  Construction,
  HardHat,
  ListChecks,
  MessagesSquare,
  TriangleAlert,
} from "lucide-react";
import { useMe } from "@/entities/session";
import { labelOf, useMeta } from "@/entities/meta";
import { useDashboard, type DashboardCounters } from "@/entities/dashboard";
import { getErrorMessage } from "@/shared/api";
import { Button, Card } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

interface Tile {
  key: keyof DashboardCounters;
  label: string;
  icon: LucideIcon;
  /** Красная плитка, если значение больше нуля. */
  alert?: boolean;
  to?: string;
}

const tiles: Tile[] = [
  { key: "my_open_tasks", label: "Мои задачи", icon: ListChecks },
  { key: "my_late_tasks", label: "Просроченные задачи", icon: AlarmClock, alert: true },
  { key: "projects", label: "Объекты", icon: Building2, to: "/projects" },
  { key: "projects_in_work", label: "Объекты в работе", icon: HardHat, to: "/projects" },
  { key: "open_blockers", label: "Открытые препятствия", icon: TriangleAlert, alert: true },
  {
    key: "late_plan_items",
    label: "Работы отстают от графика",
    icon: Construction,
    alert: true,
    to: "/work-plan",
  },
  { key: "unread_chat", label: "Непрочитанные сообщения", icon: MessagesSquare, to: "/chats" },
];

function TileBox({
  to,
  children,
  className,
}: {
  to?: string;
  children: ReactNode;
  className: string;
}) {
  return to ? (
    <Link to={to} className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

function Counters() {
  const { data, isPending, isError, error, refetch } = useDashboard();

  if (isError)
    return (
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-bad">{getErrorMessage(error, "Не удалось загрузить сводку")}</p>
        <Button size="sm" onClick={() => refetch()}>
          Повторить
        </Button>
      </Card>
    );

  // Плитки без данных (нет прав) не показываем.
  const visible = isPending ? tiles : tiles.filter((t) => data[t.key] !== undefined);

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
      {visible.map(({ key, label, icon: Icon, alert, to }) => {
        const value = data?.[key];
        const hot = alert && !!value;
        return (
          <TileBox
            key={key}
            to={to}
            className={cn(
              "flex items-center gap-3 rounded-card border border-line bg-surface p-3.5 shadow-card transition",
              to && "hover:-translate-y-0.5 hover:border-green",
            )}
          >
            <span
              className={cn(
                "grid size-[42px] flex-none place-items-center rounded-xl",
                hot ? "bg-bad-soft text-bad" : "bg-accent-soft text-navy",
              )}
            >
              <Icon size={20} strokeWidth={1.8} />
            </span>
            <span className="min-w-0">
              <b
                className={cn(
                  "block font-head text-[26px] leading-[1.1] tabular-nums",
                  hot ? "text-bad" : "text-navy",
                )}
              >
                {isPending ? (
                  <span className="inline-block h-6 w-8 animate-pulse rounded bg-surface2" />
                ) : (
                  value
                )}
              </b>
              <span className="block text-[13px] leading-tight text-muted">{label}</span>
            </span>
          </TileBox>
        );
      })}
    </div>
  );
}

export function DashboardPage() {
  const { data: user } = useMe();
  const { data: meta } = useMeta();
  const firstName = user?.full_name.split(/\s+/)[1] ?? user?.full_name;
  const position = [labelOf(meta?.roles, user?.role), ...(user?.job_titles ?? [])]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-3.5">
      <section className="relative overflow-hidden rounded-[18px] px-6 py-6 text-white shadow-[0_18px_40px_-22px_rgb(14_46_91/0.7)] bg-grid-navy">
        <div className="pointer-events-none absolute -top-30 -right-20 size-85 rounded-full bg-[radial-gradient(circle,rgb(31_209_127/0.34),transparent_68%)]" />
        <div className="relative">
          <p className="mb-1.5 font-head text-[13px] font-semibold text-glow first-letter:uppercase">
            {dayjs().locale("ru").format("dddd, D MMMM")}
          </p>
          <h2 className="text-2xl text-white">{firstName}, вот что требует внимания</h2>
          <p className="mt-1.5 text-[13.5px] text-[#b9c8de]">{position}</p>
        </div>
      </section>
      <Counters />
    </div>
  );
}
