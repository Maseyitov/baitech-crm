import { useState } from "react";
import { Link } from "react-router";
import dayjs, { type Dayjs } from "dayjs";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { planItemQueries } from "@/entities/plan";
import { blockerQueries, taskQueries } from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { Alert, Button, Card } from "@/shared/ui";

type Kind = "task" | "plan" | "blocker";
interface Ev {
  key: string;
  date: string;
  text: string;
  kind: Kind;
  to: string;
  late: boolean;
}

const KIND: Record<Kind, { label: string; cls: string }> = {
  task: { label: "Задача", cls: "border-info-line bg-info-soft text-info-ink" },
  plan: { label: "Работа по графику", cls: "border-ok-line bg-ok-soft text-ok" },
  blocker: { label: "Препятствие", cls: "border-warn-line bg-warn-soft text-warn-ink" },
};
const WEEK = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

/** Сетка месяца с понедельника: 5–6 недель по 7 дней. */
function monthGrid(first: Dayjs) {
  const shift = (first.day() + 6) % 7;
  const start = first.subtract(shift, "day");
  const weeks = Math.ceil((shift + first.daysInMonth()) / 7);
  return Array.from({ length: weeks * 7 }, (_, i) => start.add(i, "day"));
}

/** «Календарь» как ops/calendar.html у бэкенда: сроки задач, работ и препятствий по дням. */
export function Calendar() {
  const [month, setMonth] = useState(() => dayjs().startOf("month"));
  const from = month.subtract(7, "day").format("YYYY-MM-DD");
  const to = month.endOf("month").add(7, "day").format("YYYY-MM-DD");
  const today = dayjs().format("YYYY-MM-DD");

  const tasks = taskQueries.useList({ page_size: 1000, ordering: "due" });
  const plan = planItemQueries.useList({ page_size: 2000 });
  const blockers = blockerQueries.useList({ page_size: 1000, status: "open" });
  const error = tasks.error ?? plan.error ?? blockers.error;

  const events: Ev[] = [
    ...(tasks.data?.results ?? [])
      .filter((t) => t.due)
      .map((t) => ({
        key: `t${t.id}`,
        date: t.due!,
        text: t.title,
        kind: "task" as const,
        to: t.project ? `/projects/${t.project}/tasks` : "/tasks/list",
        late: t.due! < today && !["done", "confirmed"].includes(t.status),
      })),
    ...(plan.data?.results ?? [])
      .filter((i) => i.due_date)
      .map((i) => ({
        key: `p${i.id}`,
        date: i.due_date!,
        text: i.title,
        kind: "plan" as const,
        to: `/projects/${i.project}/gpr`,
        late: i.due_date! < today && i.status !== "accepted",
      })),
    ...(blockers.data?.results ?? [])
      .filter((b) => b.due && b.status === "open")
      .map((b) => ({
        key: `b${b.id}`,
        date: b.due!,
        text: b.title,
        kind: "blocker" as const,
        to: "/tasks/blockers",
        late: b.due! < today,
      })),
  ].filter((e) => e.date >= from && e.date <= to);

  const byDay = new Map<string, Ev[]>();
  for (const e of events) byDay.set(e.date, [...(byDay.get(e.date) ?? []), e]);
  const days = monthGrid(month);
  const inMonth = events.filter((e) => e.date.startsWith(month.format("YYYY-MM")));

  return (
    <div className="space-y-3.5">
      <Card className="flex flex-wrap items-center gap-3 border-t-4 border-t-accent-line">
        <h2 className="min-w-0 flex-1 font-head text-[22px] font-bold">
          {MONTHS[month.month()]} {month.year()}
        </h2>
        <div className="flex gap-1.5">
          <Button
            size="sm"
            aria-label="Предыдущий месяц"
            onClick={() => setMonth((m) => m.subtract(1, "month"))}
          >
            <ChevronLeft size={16} />
          </Button>
          <Button size="sm" onClick={() => setMonth(dayjs().startOf("month"))}>
            Сегодня
          </Button>
          <Button
            size="sm"
            aria-label="Следующий месяц"
            onClick={() => setMonth((m) => m.add(1, "month"))}
          >
            <ChevronRight size={16} />
          </Button>
        </div>
        <div className="flex w-full flex-wrap gap-3 text-[12.5px] text-muted">
          {(Object.keys(KIND) as Kind[]).map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full border", KIND[k].cls)} />
              {KIND[k].label}
            </span>
          ))}
        </div>
      </Card>

      {error && <Alert>{getErrorMessage(error)}</Alert>}

      {/* Компьютер и планшет: сетка месяца */}
      <Card className="overflow-hidden p-0 max-md:hidden">
        <div className="grid grid-cols-7 border-b border-line bg-surface2 text-center text-[12.5px] font-semibold text-muted">
          {WEEK.map((w) => (
            <div key={w} className="py-2">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const key = day.format("YYYY-MM-DD");
            const evs = byDay.get(key) ?? [];
            const out = day.month() !== month.month();
            const isToday = key === today;
            return (
              <div
                key={key}
                className={cn(
                  "min-h-28 min-w-0 border-r border-b border-row p-1.5 [&:nth-child(7n)]:border-r-0",
                  out && "bg-surface2/60",
                  day.day() === 0 || day.day() === 6 ? "bg-surface2/40" : "",
                )}
              >
                <div
                  className={cn(
                    "mb-1 grid size-7 place-items-center rounded-full text-[13px] font-semibold",
                    out && "text-muted/60",
                    isToday && "bg-green text-white",
                  )}
                >
                  {day.date()}
                </div>
                <div className="space-y-1">
                  {evs.slice(0, 3).map((e) => (
                    <Link
                      key={e.key}
                      to={e.to}
                      title={`${KIND[e.kind].label}: ${e.text}`}
                      className={cn(
                        "block truncate rounded-md border px-1.5 py-0.5 text-[12px] leading-tight transition hover:brightness-95",
                        KIND[e.kind].cls,
                        e.late && "border-bad-line bg-bad-soft text-bad",
                      )}
                    >
                      {e.text}
                    </Link>
                  ))}
                  {evs.length > 3 && (
                    <div className="px-1 text-[11.5px] text-muted">ещё {evs.length - 3}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Телефон: список дней с событиями */}
      <Card className="p-0 md:hidden">
        {inMonth.length === 0 ? (
          <p className="px-4 py-6 text-center text-muted">В этом месяце сроков нет</p>
        ) : (
          [...new Set(inMonth.map((e) => e.date))].sort().map((date) => (
            <div key={date} className="border-b border-row px-4 py-3 last:border-0">
              <div
                className={cn(
                  "mb-1.5 text-[13px] font-semibold",
                  date === today ? "text-green" : "text-muted",
                )}
              >
                {dayjs(date).format("DD.MM")} · {WEEK[(dayjs(date).day() + 6) % 7]}
                {date === today && " · сегодня"}
              </div>
              <div className="space-y-1.5">
                {byDay.get(date)!.map((e) => (
                  <Link
                    key={e.key}
                    to={e.to}
                    className={cn(
                      "block rounded-lg border px-2.5 py-1.5 text-sm",
                      KIND[e.kind].cls,
                      e.late && "border-bad-line bg-bad-soft text-bad",
                    )}
                  >
                    <span className="text-[11.5px] opacity-75">{KIND[e.kind].label}</span>
                    <span className="block">{e.text}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
