import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { UserName } from "@/entities/employee";
import { projectStateQueries, stageKeys, stageQueries } from "@/entities/site";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { DateText } from "@/shared/ui";
import { RecordCreateButton, RecordEditButton } from "@/widgets/dictionary";
import { stateConfig } from "@/widgets/site-work";

const DONE = new Set(["done", "excluded", "other"]);

function Node({ label, now, children }: { label: string; now?: boolean; children: ReactNode }) {
  return (
    <div className="relative min-w-0 pt-5 pr-2.5 max-md:pt-0 max-md:pb-3 max-md:pl-6">
      <span
        className={cn(
          "absolute top-0 left-0 size-3.5 rounded-full border-2 border-white bg-green",
          now && "stg-dot border-[#ffe08a] bg-[#ffb020]",
        )}
      />
      <small className="block text-xs text-[#9db0cc]">{label}</small>
      <div
        className={cn(
          "text-sm font-medium break-words",
          now && "stg-blink inline-block rounded-md px-2 py-0.5 font-bold text-[#1b1300]",
        )}
      >
        {children}
      </div>
    </div>
  );
}

const orDash = (v: ReactNode) => v || <span className="text-[#8fa3c2] italic">нет сведений</span>;

/** «Текущее состояние работ»: этапы объекта и на чём остановились (как на главной объекта у бэкенда). */
export function StateBlock({ project }: { project: number }) {
  const { data: stages } = stageQueries.useList({ ...LOOKUP_PAGE, project });
  const { data: states } = projectStateQueries.useList({
    project,
    ordering: "-updated_at",
    page_size: 1,
  });
  const s = states?.results[0];
  const byKey = new Map(stages?.results.map((x) => [x.key, x]));
  const nowKey =
    stages && stages.results.length > 0
      ? (
          stageKeys.find((k) => byKey.get(k.code)?.status === "work") ??
          stageKeys.find((k) => !DONE.has(byKey.get(k.code)?.status ?? ""))
        )?.code
      : undefined;

  const nowStage = nowKey ? byKey.get(nowKey) : undefined;

  return (
    <section className="rounded-2xl p-4 text-[#e6ecf3] shadow-[0_18px_40px_-24px_rgb(14_46_91/0.7)] bg-grid-navy sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <h3 className="text-base text-white">Текущее состояние работ</h3>
        <div className="[&_button]:min-h-8 [&_button]:border-[#4a6aa0] [&_button]:bg-transparent [&_button]:px-2.5 [&_button]:text-[13px] [&_button]:text-white [&_button]:shadow-none [&_button:hover]:bg-navy-act">
          {s ? (
            <RecordEditButton config={stateConfig} queries={projectStateQueries} item={s} />
          ) : (
            <RecordCreateButton
              config={stateConfig}
              queries={projectStateQueries}
              fixed={{ project }}
            >
              Заполнить состояние
            </RecordCreateButton>
          )}
        </div>
      </div>

      <ol
        className="mb-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8"
        aria-label="Этапы объекта"
      >
        {stageKeys.map((k, i) => {
          const st = byKey.get(k.code);
          const now = k.code === nowKey;
          const done = DONE.has(st?.status ?? "") && !now;
          const skipped = st?.status === "excluded" || st?.status === "other";
          return (
            <li
              key={k.code}
              aria-current={now ? "step" : undefined}
              title={st?.note || k.label}
              className={cn(
                "flex min-w-0 flex-col gap-1 rounded-[10px] border border-[#34568c] bg-white/6 px-2.5 py-2 text-[12.5px] leading-tight text-[#b3c2da]",
                done && "border-[#2e9e6b] text-[#d6f2e4]",
                skipped && "border-dashed opacity-60",
                now && "stg-blink border-[#ffe08a] font-bold text-[#1b1300]",
              )}
            >
              <b
                className={cn(
                  "grid size-[22px] place-items-center rounded-full bg-[#34568c] text-xs text-white",
                  done && "bg-[#2e9e6b]",
                  st?.status === "work" && "bg-[#4a8dff]",
                  now && "bg-[#1b1300] text-[#ffd966]",
                )}
              >
                {done && !skipped ? <Check size={13} strokeWidth={3} /> : i + 1}
              </b>
              <span className="break-words">{k.label}</span>
              {now && (
                <em className="text-[11px] font-extrabold tracking-[0.04em] uppercase not-italic">
                  Остановились здесь
                </em>
              )}
            </li>
          );
        })}
      </ol>

      {nowStage?.note && (
        <div className="mb-3 rounded-lg border-l-4 border-[#ffb020] bg-[#ffb020]/10 px-3 py-2.5">
          <small className="block text-xs text-[#ffd98a]">
            Сейчас: {stageKeys.find((k) => k.code === nowKey)?.label}
          </small>
          <p className="mt-0.5 text-sm">{nowStage.note}</p>
        </div>
      )}

      {s ? (
        <>
          <div className="relative mb-3 grid grid-cols-1 before:absolute before:top-1.5 before:bottom-1.5 before:left-1.5 before:w-0.5 before:bg-linear-to-b before:from-glow before:to-[#34568c] md:grid-cols-6 md:before:top-1.5 md:before:right-1.5 md:before:bottom-auto md:before:h-0.5 md:before:w-auto md:before:bg-linear-to-r">
            <Node label="Этап и участок">
              {orDash([s.stage, s.area].filter(Boolean).join(", "))}
            </Node>
            <Node label="Последняя завершённая работа">{orDash(s.last_done)}</Node>
            <Node label="Остановились на" now>
              {orDash(s.stopped_at)}
            </Node>
            <Node label="Следующий шаг">{orDash(s.next_step)}</Node>
            <Node label="Ответственный">{orDash(s.resp && <UserName id={s.resp} />)}</Node>
            <Node label="Срок">{orDash(s.due && <DateText value={s.due} />)}</Node>
          </div>
          <div className="mb-2.5 grid gap-3 md:grid-cols-2">
            <div>
              <small className="block text-xs text-[#9db0cc]">Причина остановки</small>
              {orDash(s.reason)}
            </div>
            <div>
              <small className="block text-xs text-[#9db0cc]">Что требуется для продолжения</small>
              {orDash(s.need)}
            </div>
          </div>
          <div className="flex flex-wrap gap-x-4.5 gap-y-1.5 text-[13px] text-[#b3c2da]">
            <span>
              Обновил(а) {s.updated_by ? <UserName id={s.updated_by} /> : "—"},{" "}
              <DateText value={s.updated_at} time />
            </span>
            {s.source && <span>Источник: {s.source}</span>}
          </div>
        </>
      ) : (
        <p className="text-sm text-[#b3c2da]">
          Состояние работ ещё не записано: на чём остановились, что мешает и какой следующий шаг.
        </p>
      )}
    </section>
  );
}
