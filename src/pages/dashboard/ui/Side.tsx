import { useState } from "react";
import { Link } from "react-router";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProjectLink, type Project } from "@/entities/project";
import { eventQueries, taskQueries, type Task } from "@/entities/site";
import { cn } from "@/shared/lib/cn";
import { dxCard } from "@/shared/lib/motion";

const DONE = ["done", "confirmed"];
const WEEK = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

interface Due {
  date: string;
  title: string;
  to: string;
  sub: string;
}

/** Календарь сроков: задачи и плановые сдачи объектов. Нажатие на день показывает, что в нём. */
function Calendar({ items }: { items: Due[] }) {
  const [month, setMonth] = useState(() => dayjs().startOf("month"));
  const [picked, setPicked] = useState<string | null>(null);
  const today = dayjs().format("YYYY-MM-DD");
  const first = month.subtract((month.day() + 6) % 7, "day");
  const days = Array.from({ length: 42 }, (_, i) => first.add(i, "day"));
  const byDay = new Map<string, Due[]>();
  for (const it of items) byDay.set(it.date, [...(byDay.get(it.date) ?? []), it]);
  const weeks = days.at(35)!.month() === month.month() ? 6 : 5;
  const dayItems = picked ? (byDay.get(picked) ?? []) : [];
  return (
    <section className={cn(dxCard(), "h-auto")}>
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="text-[15px] capitalize">{month.locale("ru").format("MMMM YYYY")}</h3>
        <span className="flex gap-1">
          {[
            [-1, ChevronLeft, "Прошлый месяц"],
            [1, ChevronRight, "Следующий месяц"],
          ].map(([d, Icon, label]) => {
            const I = Icon as typeof ChevronLeft;
            return (
              <button
                key={label as string}
                type="button"
                aria-label={label as string}
                onClick={() => setMonth((m) => m.add(d as number, "month"))}
                className="grid size-7 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"
              >
                <I size={16} />
              </button>
            );
          })}
        </span>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[12.5px]">
        {WEEK.map((w) => (
          <span key={w} className="py-1 text-[11px] text-muted">
            {w}
          </span>
        ))}
        {days.slice(0, weeks * 7).map((d) => {
          const key = d.format("YYYY-MM-DD");
          const its = byDay.get(key);
          const late = its && key < today;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setPicked(picked === key ? null : key)}
              className={cn(
                "relative cursor-pointer rounded-lg py-1.5 tabular-nums transition hover:bg-surface2",
                d.month() !== month.month() && "text-muted/60",
                key === today && "bg-green font-bold text-white hover:bg-green",
                picked === key && key !== today && "ring-2 ring-green/60",
              )}
            >
              {d.date()}
              {its && (
                <i
                  className={cn(
                    "absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full",
                    late ? "bg-bad" : key === today ? "bg-white" : "bg-warn",
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="mt-3 border-t border-line pt-2.5">
          <b className="text-[13px]">{dayjs(picked).locale("ru").format("D MMMM")}</b>
          {dayItems.length === 0 && <p className="text-[12.5px] text-muted">Сроков нет.</p>}
          {dayItems.map((it, i) => (
            <Link key={i} to={it.to} className="mt-1.5 block text-[13px] hover:text-green">
              {it.title}
              <small className="block text-[11.5px] text-muted">{it.sub}</small>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

function dueChip(due: string | null) {
  if (!due) return null;
  const d = dayjs(due).startOf("day").diff(dayjs().startOf("day"), "day");
  if (d < 0) return ["Просрочено", "bg-bad-soft text-bad"] as const;
  if (d === 0) return ["Сегодня", "bg-warn-soft text-warn-ink"] as const;
  if (d === 1) return ["Завтра", "bg-warn-soft text-warn-ink"] as const;
  return [dayjs(due).locale("ru").format("D MMM").replace(".", ""), "bg-ok-soft text-ok"] as const;
}

function MyTasks({ tasks, loaded }: { tasks: Task[]; loaded: boolean }) {
  return (
    <section className={cn(dxCard(), "h-auto")}>
      <div className="mb-1.5 flex items-center justify-between">
        <h3 className="text-[15px]">Мои задачи</h3>
        <Link to="/tasks/list" className="text-[13px] font-semibold text-green hover:underline">
          Все →
        </Link>
      </div>
      {loaded && tasks.length === 0 && (
        <p className="py-1 text-sm text-muted">Свободно. Задач на вас нет.</p>
      )}
      {tasks.slice(0, 4).map((t) => {
        const chip = dueChip(t.due);
        return (
          <div
            key={t.id}
            className="flex items-center gap-2.5 border-b border-line py-2.5 text-[13px] last:border-0"
          >
            <span className="size-4 flex-none rounded-[5px] border-2 border-line" aria-hidden />
            <span className="min-w-0 flex-1">
              <Link to="/tasks/list" className="hover:text-green">
                {t.title}
              </Link>
              {t.project && (
                <small className="block text-[11.5px] text-muted">
                  <ProjectLink id={t.project} />
                </small>
              )}
            </span>
            {chip && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap",
                  chip[1],
                )}
              >
                {chip[0]}
              </span>
            )}
          </div>
        );
      })}
    </section>
  );
}

/** Время события: сегодня — часы, иначе дата. */
function ago(at: string) {
  const d = dayjs(at);
  return d.format(d.isSame(dayjs(), "day") ? "HH:mm" : "DD.MM.YYYY HH:mm");
}

/**
 * Цвет точки события. Вида события сервер не отдаёт, поэтому смотрим на признак денег и текст:
 * красный — препятствие или замечание, оранжевый — просрочка или доработка,
 * зелёный — деньги, приёмка, сдача; синий — остальное.
 */
function eventTone(e: { text: string; money: boolean }) {
  const t = e.text.toLowerCase();
  if (/препятстви|замечани/.test(t)) return "bg-bad";
  if (/просроч|отста|доработк|отклон|возвра/.test(t)) return "bg-warn";
  if (e.money || /оплат|поступ|принят|приня|сдан|подписан|закрыт/.test(t)) return "bg-green";
  return "bg-info";
}
const TONE_TITLE: Record<string, string> = {
  "bg-bad": "Проблема",
  "bg-warn": "Требует внимания",
  "bg-green": "Деньги или приёмка",
  "bg-info": "Ход работ",
};

/** «Важное»: последние события по объектам. */
function Important() {
  const { data } = eventQueries.useList({ ordering: "-at", page_size: 5 });
  return (
    <section className={cn(dxCard(), "h-auto")}>
      <div className="mb-1.5 flex items-center justify-between">
        <h3 className="text-[15px]">Важное</h3>
        <Link to="/activity" className="text-[13px] font-semibold text-green hover:underline">
          Все →
        </Link>
      </div>
      {data && data.results.length === 0 && (
        <p className="py-1 text-sm text-muted">Событий пока нет.</p>
      )}
      {data?.results.map((e) => (
        <div
          key={e.id}
          className="flex gap-2.5 border-b border-line py-2.5 text-[13px] last:border-0"
        >
          <i
            className={cn("mt-1.5 size-2 flex-none rounded-full", eventTone(e))}
            title={TONE_TITLE[eventTone(e)]}
          />
          <span className="min-w-0 break-words">
            {e.text}
            <small className="flex flex-wrap gap-x-1 text-[11.5px] text-muted">
              <ProjectLink id={e.project} /> <span>· {ago(e.at)}</span>
            </small>
          </span>
        </div>
      ))}
    </section>
  );
}

/** Правая колонка: календарь, мои задачи, важное. */
export function Side({
  me,
  projects,
  pv,
}: {
  me: number | undefined;
  projects: Project[];
  pv: boolean;
}) {
  const { data } = taskQueries.useList(
    { assignee: me, ordering: "due", page_size: 100 },
    { enabled: !!me },
  );
  const tasks = (data?.results ?? []).filter((t) => !DONE.includes(t.status));
  const items: Due[] = [
    ...tasks
      .filter((t) => t.due)
      .map((t) => ({ date: t.due!, title: t.title, to: "/tasks/list", sub: "Моя задача" })),
    ...projects
      .filter((p) => p.plan_end)
      .map((p) => ({
        date: p.plan_end!,
        title: `Сдача: ${p.name}`,
        to: `/projects/${p.id}`,
        sub: "Плановый срок объекта",
      })),
  ];
  return (
    <div className="flex flex-col gap-3.5 [&>*]:shrink-0">
      <Calendar items={items} />
      <MyTasks tasks={tasks} loaded={!!data} />
      {pv && <Important />}
    </div>
  );
}
