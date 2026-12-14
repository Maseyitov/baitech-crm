import type React from "react";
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
import { spotlightMove, useClock, useCountUp, useReveal } from "@/shared/lib/motion";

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
  index,
}: {
  to?: string;
  children: ReactNode;
  className: string;
  index: number;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} data-reveal style={{ "--i": index } as React.CSSProperties}>
      {to ? (
        <Link to={to} className={className} onPointerMove={spotlightMove}>
          {children}
        </Link>
      ) : (
        <div className={className} onPointerMove={spotlightMove}>
          {children}
        </div>
      )}
    </div>
  );
}

/** Число плитки «набегает» от нуля. */
function CountUp({ value }: { value: number | undefined }) {
  const v = useCountUp(value);
  return <>{v ?? "—"}</>;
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
      {visible.map(({ key, label, icon: Icon, alert, to }, index) => {
        const value = data?.[key];
        const hot = alert && !!value;
        return (
          <TileBox
            key={key}
            to={to}
            index={index}
            className={cn(
              "spotlight group flex h-full items-center gap-3 rounded-card border border-line bg-surface p-3.5 shadow-card transition duration-200",
              to &&
                "hover:-translate-y-[3px] hover:border-green/55 hover:shadow-[0_14px_34px_-18px_rgb(14_46_91/0.45)]",
            )}
          >
            <span
              className={cn(
                "grid size-[42px] flex-none place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-8",
                hot
                  ? "animate-[dx-warn_2.4s_ease-in-out_infinite] bg-bad-soft text-bad"
                  : "bg-accent-soft text-navy",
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
                  <CountUp value={value} />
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
      <section className="relative overflow-hidden rounded-[22px] px-6 py-7 text-white shadow-[0_30px_60px_-34px_rgb(8_27_56/0.8)] bg-grid-navy sm:px-8">
        <span className="dx-blob -top-35 -right-22 size-85 bg-glow opacity-[.38]" />
        <span className="dx-blob -bottom-48 left-[30%] size-75 bg-[#2e7bff] opacity-[.32] [animation-delay:-5s]" />
        <span className="dx-blob -top-22 -left-18 size-55 bg-[#7b5cff] opacity-[.28] [animation-delay:-9s]" />
        <div className="relative">
          <p className="mb-2.5 flex items-center gap-2 font-head text-[13px] font-semibold tracking-[0.02em] text-[#9fe9c6] first-letter:uppercase">
            <span className="size-2 animate-[dx-pulse_2s_infinite] rounded-full bg-glow" />
            <Clock />
          </p>
          <h2 className="text-[clamp(24px,3vw,34px)] leading-tight text-white">
            {firstName},{" "}
            <span className="bg-linear-to-r from-white to-[#8ff0c2] bg-clip-text text-transparent">
              вот что требует внимания
            </span>
          </h2>
          <p className="mt-2 text-[15px] text-[#b9c8de]">{position}</p>
        </div>
      </section>
      <Counters />
    </div>
  );
}

/** Дата и живые часы в шапке. */
function Clock() {
  const now = useClock();
  const d = dayjs(now).locale("ru");
  return (
    <span className="first-letter:uppercase">
      {d.format("dddd, D MMMM")} · {d.format("HH:mm")}
    </span>
  );
}
