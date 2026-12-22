import { Check } from "lucide-react";
import { currentStage, DONE, projectStateQueries, stageQueries, TRACK } from "@/entities/site";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { RecordCreateButton, RecordEditButton } from "@/widgets/dictionary";
import { stateConfig } from "@/widgets/site-work";

/** «Текущее состояние работ»: 12 этапов объекта и на каком остановились. */
export function StateBlock({ project }: { project: number }) {
  const { data: stages } = stageQueries.useList({ ...LOOKUP_PAGE, project });
  const { data: states } = projectStateQueries.useList({
    project,
    ordering: "-updated_at",
    page_size: 1,
  });
  const s = states?.results[0];
  const byKey = new Map(stages?.results.map((x) => [x.key, x]));
  const nowIdx = currentStage(stages?.results ?? []);

  return (
    <section className="rounded-2xl p-4 text-[#e6ecf3] shadow-[0_18px_40px_-24px_rgb(14_46_91/0.7)] bg-grid-navy sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <h3 className="text-base text-white">Текущее состояние работ</h3>
        <div className="[&_button]:min-h-8 [&_button]:border-[#4a6aa0] [&_button]:bg-transparent [&_button]:px-2.5 [&_button]:text-[13px] [&_button]:text-white [&_button]:shadow-none [&_button:hover]:bg-navy-act">
          {s ? (
            <RecordEditButton
              config={stateConfig}
              queries={projectStateQueries}
              item={s}
              icon={false}
              label="Обновить состояние"
            />
          ) : (
            <RecordCreateButton
              config={stateConfig}
              queries={projectStateQueries}
              fixed={{ project }}
              plain
            >
              Обновить состояние
            </RecordCreateButton>
          )}
        </div>
      </div>

      <ol
        className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6"
        aria-label="Этапы проекта"
      >
        {TRACK.map((k, i) => {
          const st = byKey.get(k.key);
          const isNow = i === nowIdx;
          const done = DONE.has(st?.status ?? "") && !isNow;
          const skipped = st?.status === "excluded" || st?.status === "other";
          return (
            <li
              key={k.key}
              aria-current={isNow ? "step" : undefined}
              title={st?.note ? `${k.label} — ${st.note}` : k.label}
              className={cn(
                "flex min-w-0 flex-col gap-1 rounded-[10px] border border-[#34568c] bg-white/6 px-2.5 py-2 text-[12.5px] leading-tight text-[#b3c2da]",
                done && "border-[#2e9e6b] text-[#d6f2e4]",
                skipped && "border-dashed opacity-60",
                isNow && "stg-blink border-[#ffe08a] font-bold text-[#1b1300]",
              )}
            >
              <b
                className={cn(
                  "grid size-[22px] place-items-center rounded-full bg-[#34568c] text-xs text-white",
                  done && "bg-[#2e9e6b]",
                  st?.status === "work" && "bg-[#4a8dff]",
                  isNow && "bg-[#1b1300] text-[#ffd966]",
                )}
              >
                {done && !skipped ? <Check size={13} strokeWidth={3} /> : i + 1}
              </b>
              <span className="break-words">{k.label}</span>
              {isNow && (
                <em className="text-[11px] font-extrabold tracking-[0.04em] uppercase not-italic">
                  Остановились здесь
                </em>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
