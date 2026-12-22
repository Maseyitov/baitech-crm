import type { CSSProperties } from "react";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import { useClock } from "@/shared/lib/motion";
import { shortMoney } from "../model/money";

const greeting = (h: number) =>
  h < 5 ? "Доброй ночи" : h < 12 ? "Доброе утро" : h < 18 ? "Добрый день" : "Добрый вечер";

/** Кольцо готовности: прорисовывается от нуля. null — посчитать нельзя, прочерк. */
function ReadyRing({ value }: { value: number | null }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-[96px] flex-none">
      <svg viewBox="0 0 96 96" className="size-full -rotate-90" aria-hidden>
        <circle cx="48" cy="48" r={r} fill="none" strokeWidth="9" stroke="rgb(255 255 255 / .14)" />
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          className="ring-draw stroke-glow drop-shadow-[0_0_6px_rgb(31_209_127/0.6)]"
          strokeDasharray={`${(c * (value ?? 0)) / 100} ${c}`}
          style={{ "--c": c } as CSSProperties}
        />
      </svg>
      <span className="absolute inset-0 grid place-content-center text-center">
        <b className="font-head text-[22px] leading-none font-bold tabular-nums">
          {value === null ? "—" : `${value}%`}
        </b>
        <small className="mt-1 text-[10px] text-[#b9c8de]">готовность</small>
      </span>
    </div>
  );
}

/** Силуэт города с краном — фон шапки. */
function Skyline() {
  return (
    <svg
      viewBox="0 0 320 170"
      className="pointer-events-none absolute right-[300px] bottom-0 hidden h-[170px] fill-white opacity-[.1] xl:block"
      aria-hidden
    >
      <rect x="10" y="80" width="40" height="90" />
      <rect x="58" y="40" width="50" height="130" />
      <rect x="116" y="95" width="34" height="75" />
      <rect x="158" y="20" width="44" height="150" />
      <rect x="210" y="70" width="38" height="100" />
      <path d="M262 170V30h4v140zM230 34h110v5H230zM300 39l-6 30h3l6-30z" />
      <rect x="290" y="69" width="10" height="12" />
    </svg>
  );
}

export function Hero({
  name,
  inWork,
  late,
  avgReady,
  income,
  updatedAt,
}: {
  name: string;
  inWork: number | undefined;
  late: number;
  avgReady: number | null;
  /** Поступления за месяц и изменение к прошлому (в процентах); undefined — нет права. */
  income?: { value: number; change: number | null } | null;
  updatedAt: number;
}) {
  const now = dayjs(useClock()).locale("ru");
  return (
    <section className="relative flex flex-col gap-5 overflow-hidden rounded-[22px] px-5 py-6 text-white shadow-[0_30px_60px_-34px_rgb(8_27_56/0.8)] bg-grid-navy sm:px-7 lg:flex-row lg:items-center">
      <span className="dx-blob -top-35 -right-22 size-85 bg-glow opacity-[.32]" />
      <span className="dx-blob -bottom-48 left-[30%] size-75 bg-[#2e7bff] opacity-[.3] [animation-delay:-5s]" />
      <Skyline />
      <div className="relative min-w-0 flex-1">
        <p className="mb-2 font-head text-[12.5px] font-semibold tracking-[0.04em] text-[#9fe9c6] uppercase">
          {now.format("dddd, D MMMM")}
        </p>
        <h2 className="text-[clamp(24px,3vw,32px)] leading-[1.15] font-bold tracking-[-0.02em] text-white">
          {greeting(now.hour())}, {name}
        </h2>
        <p className="mt-2 max-w-[460px] text-[14.5px] text-[#c9d8ec]">
          Вот что происходит в компании сегодня.
          {inWork !== undefined && (
            <span className="mt-1 flex flex-wrap gap-x-3">
              <span>{`Объекты в работе: ${inWork}`}</span>
              <span>{late ? `Отстают от графика: ${late}` : "Все идут по графику"}</span>
            </span>
          )}
        </p>
        {updatedAt > 0 && (
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[12.5px]">
            <i className="size-2 animate-[dx-pulse_2s_infinite] rounded-full bg-glow" />
            Данные на {dayjs(updatedAt).format("HH:mm")}
          </span>
        )}
      </div>
      {inWork !== undefined && (
        <div className="relative flex items-center gap-4 rounded-[18px] border border-white/20 bg-white/10 px-4 py-3.5 backdrop-blur-sm lg:w-[300px]">
          <ReadyRing value={avgReady} />
          <div className="min-w-0">
            <small className="block text-[11.5px] font-semibold tracking-[0.04em] text-[#b9c8de] uppercase">
              Объекты и деньги
            </small>
            {income ? (
              <>
                <b className="mt-1 block font-head text-[18px] leading-tight">
                  {shortMoney(income.value)} сом
                </b>
                <span className="text-[12px] text-[#c9d8ec]">пришло в этом месяце</span>
                {income.change !== null && (
                  <span
                    className={
                      income.change >= 0
                        ? "mt-1 block text-[12px] font-bold text-[#86efac]"
                        : "mt-1 block text-[12px] font-bold text-[#fca5a5]"
                    }
                  >
                    {income.change >= 0 ? "▲ +" : "▼ −"}
                    {Math.abs(income.change)}% <span>к прошлому месяцу</span>
                  </span>
                )}
              </>
            ) : (
              <span className="mt-1 block text-[13px] text-[#c9d8ec]">
                Средняя готовность объектов в работе
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
