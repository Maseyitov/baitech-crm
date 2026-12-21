import { Link } from "react-router";
import dayjs from "dayjs";
import { ProjectLink } from "@/entities/project";
import { eventQueries, taskQueries } from "@/entities/site";
import { cn } from "@/shared/lib/cn";
import { dxCard, spotlightMove } from "@/shared/lib/motion";
import { DateText, Reveal } from "@/shared/ui";

const DONE = ["done", "confirmed"];

/** Плавная кривая по точкам (как спарклайн бэкенда). */
function sparkPath(points: number[], W = 300, H = 80, pad = 6) {
  const max = Math.max(...points, 1);
  const pts = points.map((v, i) => [
    (i * W) / (points.length - 1),
    H - pad - (v / max) * (H - pad * 2),
  ]);
  return pts
    .map(([x, y], i) => {
      if (!i) return `M${x},${y}`;
      const [ax, ay] = pts[i - 1]!;
      const cx = (ax + x) / 2;
      return `C${cx},${ay} ${cx},${y} ${x},${y}`;
    })
    .join(" ");
}

/** «Активность за 14 дней»: события объектов по дням. */
function ActivityCard() {
  const { data } = eventQueries.useList({ ordering: "-at", page_size: 300 });
  const days = Array.from({ length: 14 }, (_, i) => dayjs().subtract(13 - i, "day"));
  const counts = days.map(
    (d) => data?.results.filter((e) => dayjs(e.at).isSame(d, "day")).length ?? 0,
  );
  const total = counts.reduce((a, b) => a + b, 0);
  const d = sparkPath(counts);
  return (
    <div className={dxCard()} onPointerMove={spotlightMove}>
      <div className="mb-3 flex items-center justify-between gap-2.5">
        <h3 className="text-[15px]">Активность за 14 дней</h3>
        <span className="rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-semibold text-ok">
          {total} {total === 1 ? "событие" : total > 1 && total < 5 ? "события" : "событий"}
        </span>
      </div>
      {data && (
        <svg viewBox="0 0 300 80" preserveAspectRatio="none" className="block h-[120px] w-full">
          <path d={`${d} L300,80 L0,80 Z`} className="spark-fill fill-green/12" />
          <path
            d={d}
            pathLength={100}
            vectorEffect="non-scaling-stroke"
            className="spark-line fill-none stroke-green [stroke-width:1.8] [stroke-linecap:round]"
          />
        </svg>
      )}
    </div>
  );
}

/** «Мои ближайшие задачи». */
function MyTasks({ me }: { me: number }) {
  const { data } = taskQueries.useList({ assignee: me, ordering: "due", page_size: 50 });
  const tasks = data?.results.filter((t) => !DONE.includes(t.status)).slice(0, 5) ?? [];
  const today = dayjs().format("YYYY-MM-DD");
  return (
    <div className={dxCard()} onPointerMove={spotlightMove}>
      <div className="mb-3 flex items-center justify-between gap-2.5">
        <h3 className="text-[15px]">Мои ближайшие задачи</h3>
        <Link to="/tasks/list" className="text-[13px] font-semibold text-green hover:underline">
          Все →
        </Link>
      </div>
      {data && tasks.length === 0 && (
        <p className="my-1.5 text-sm text-muted">Свободно. Задач на вас нет.</p>
      )}
      {tasks.map((t) => {
        const late = !!t.due && t.due < today;
        return (
          <div
            key={t.id}
            className="flex items-center gap-3 rounded-[10px] border-t border-line px-1.5 py-2.5 transition-[background-color,padding] first:border-0 hover:bg-surface2 hover:pl-3"
          >
            <span className={cn("size-[9px] flex-none rounded-full bg-green", late && "bg-bad")} />
            <span className="min-w-0 flex-1 text-sm">
              {t.title}
              <small className="mt-px block text-xs text-muted">
                <ProjectLink id={t.project} />
              </small>
            </span>
            {t.due && (
              <em
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs not-italic tabular-nums",
                  late ? "bg-bad-soft font-semibold text-bad" : "text-muted",
                )}
              >
                <DateText value={t.due} />
              </em>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ActivityRow({ me }: { me: number | undefined }) {
  return (
    <div className="grid gap-3.5 lg:grid-cols-[1.2fr_1fr]">
      <Reveal>
        <ActivityCard />
      </Reveal>
      <Reveal index={1}>{me ? <MyTasks me={me} /> : null}</Reveal>
    </div>
  );
}
