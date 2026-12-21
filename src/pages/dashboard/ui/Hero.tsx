import type { CSSProperties } from "react";
import { Link } from "react-router";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import { CalendarRange } from "lucide-react";
import { useClock } from "@/shared/lib/motion";

const greeting = (h: number) =>
  h < 5 ? "Доброй ночи" : h < 12 ? "Доброе утро" : h < 18 ? "Добрый день" : "Добрый вечер";

/** Кольцо в тёмной шапке: светится и прорисовывается от нуля (dx-ring у бэкенда). */
/** value = null — данных нет (не загрузилось или нет прав): пустое кольцо с прочерком. */
function HeroRing({ value, label }: { value: number | null; label: string }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative w-[min(30%,104px)] text-center sm:w-[104px]">
      <svg viewBox="0 0 104 104" className="aspect-square w-full -rotate-90" aria-hidden>
        <circle cx="52" cy="52" r={r} fill="none" strokeWidth="6" stroke="rgb(255 255 255 / .13)" />
        <circle
          cx="52"
          cy="52"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="ring-draw stroke-glow drop-shadow-[0_0_6px_rgb(31_209_127/0.7)]"
          strokeDasharray={`${(c * (value ?? 0)) / 100} ${c}`}
          style={{ "--c": c } as CSSProperties}
        />
      </svg>
      <b className="absolute inset-x-0 top-[calc(50%-26px)] font-head text-[19px] font-bold text-white tabular-nums sm:top-[34px] sm:text-[22px]">
        {value === null ? "—" : `${value}%`}
      </b>
      <span className="mt-1.5 block text-[10.5px] leading-tight text-[#b9c8de] sm:text-[11.5px]">
        {label}
      </span>
    </div>
  );
}

export function Hero({
  name,
  inWork,
  rework,
  review,
  rings,
  unknown,
}: {
  name: string;
  inWork: number;
  rework: number;
  review: number;
  rings: { onSchedule: number | null; tasksOnTime: number | null; avgReady: number | null };
  /** Сводка не загрузилась: не пишем «Всё под контролем». */
  unknown?: boolean;
}) {
  const now = dayjs(useClock()).locale("ru");
  return (
    <section className="relative grid items-center gap-7 overflow-hidden rounded-[22px] px-5 py-6 text-white shadow-[0_30px_60px_-34px_rgb(8_27_56/0.8)] bg-grid-navy sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_auto]">
      <span className="dx-blob -top-35 -right-22 size-85 bg-glow opacity-[.38]" />
      <span className="dx-blob -bottom-48 left-[30%] size-75 bg-[#2e7bff] opacity-[.32] [animation-delay:-5s]" />
      <span className="dx-blob -top-22 -left-18 size-55 bg-[#7b5cff] opacity-[.28] [animation-delay:-9s]" />
      <div className="relative min-w-0">
        <p className="mb-2.5 flex items-center gap-2 font-head text-[13px] font-semibold tracking-[0.02em] text-[#9fe9c6]">
          <span className="size-2 flex-none animate-[dx-pulse_2s_infinite] rounded-full bg-glow" />
          <span className="first-letter:uppercase">
            {now.format("dddd, D MMMM")} · {now.format("HH:mm")}
          </span>
        </p>
        <h2 className="text-[clamp(26px,3.4vw,40px)] leading-[1.12] font-bold tracking-[-0.02em] text-white">
          {greeting(now.hour())},{" "}
          <span className="bg-linear-to-r from-white to-[#8ff0c2] bg-clip-text text-transparent">
            {name}
          </span>
        </h2>
        <p className="mt-3 max-w-[560px] text-[15px] text-[#b9c8de]">
          {inWork || rework || review
            ? `Объектов в работе: ${inWork}. Исправить: ${rework} · на проверке: ${review}.`
            : unknown
              ? "Сводка пока недоступна."
              : "Всё под контролем."}
        </p>
        <div className="mt-5.5 flex flex-wrap gap-2.5">
          <Link
            to="/tasks/plan"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/18 bg-white/10 px-4 py-2.5 font-head text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/18"
          >
            <CalendarRange size={16} /> График работ
          </Link>
        </div>
      </div>
      <div className="relative flex justify-between gap-1 sm:justify-start sm:gap-5.5">
        <HeroRing value={rings.onSchedule} label="Работы идут по графику" />
        <HeroRing value={rings.tasksOnTime} label="Задачи в срок" />
        <HeroRing value={rings.avgReady} label="Средняя готовность объектов" />
      </div>
    </section>
  );
}
