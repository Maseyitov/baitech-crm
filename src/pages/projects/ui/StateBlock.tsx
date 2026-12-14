import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { UserName } from "@/entities/employee";
import { projectStateQueries, stageQueries } from "@/entities/site";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { DateText } from "@/shared/ui";
import { RecordCreateButton, RecordEditButton } from "@/widgets/dictionary";
import { stateConfig } from "@/widgets/site-work";

const DONE = new Set(["done", "excluded", "other"]);

/**
 * Регламент этапов бэкенда (stage_track, 12 этапов). Ключи сопоставляются с
 * записями «Этапы» (project-stages) по полю key.
 */
const TRACK = [
  {
    key: "contract",
    label: "Подписание договора",
    what: "Согласовываем системы, объёмы, стоимость, сроки, условия оплаты и границы ответственности. Отдельно фиксируем, кто выполняет ПНР.",
    done: "Договор и приложения подписаны. Руководитель проекта назначен.",
  },
  { key: "docs", label: "Приёмка и проверка документации", what: "", done: "" },
  { key: "survey", label: "Обследование и согласование фронта работ", what: "", done: "" },
  { key: "planning", label: "Планирование и мобилизация", what: "", done: "" },
  { key: "supply", label: "Комплектация и выдача материалов", what: "", done: "" },
  { key: "routes", label: "Разметка и монтаж кабельных трасс", what: "", done: "" },
  { key: "cabling", label: "Прокладка и маркировка кабеля", what: "", done: "" },
  { key: "cabinets", label: "Монтаж шкафов и оборудования", what: "", done: "" },
  { key: "termination", label: "Оконцевание и коммутация", what: "", done: "" },
  { key: "check", label: "Проверка монтажа и линий", what: "", done: "" },
  { key: "ready", label: "Подтверждение готовности к ПНР", what: "", done: "" },
  { key: "pnr", label: "Пусконаладочные работы (ПНР)", what: "", done: "" },
];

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
          "text-sm font-[550] break-words",
          now &&
            children !== "—" &&
            "stg-blink inline-block rounded-md px-2 py-0.5 font-bold text-[#1b1300]",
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
  const nowIdx = Math.max(
    0,
    TRACK.findIndex((k) => byKey.get(k.key)?.status === "work") >= 0
      ? TRACK.findIndex((k) => byKey.get(k.key)?.status === "work")
      : TRACK.findIndex((k) => !DONE.has(byKey.get(k.key)?.status ?? "")),
  );
  const now = TRACK[nowIdx];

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
        className="mt-1.5 mb-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6"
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

      {(now.what || now.done) && (
        <div className="mb-3 grid gap-3.5 rounded-lg border-l-4 border-[#ffb020] bg-[#ffb020]/10 px-3 py-2.5 md:grid-cols-2">
          <div>
            <small className="block text-xs text-[#ffd98a]">Что делаем на этом этапе</small>
            <p className="mt-0.5 text-sm">{now.what || "—"}</p>
          </div>
          <div>
            <small className="block text-xs text-[#ffd98a]">По чему видно, что этап завершён</small>
            <p className="mt-0.5 text-sm">{now.done || "—"}</p>
          </div>
        </div>
      )}

      <details className="mb-3 text-[13px]">
        <summary className="cursor-pointer text-[#9db0cc]">Регламент всех этапов</summary>
        <div className="overflow-x-auto">
          <table className="mt-2 w-full border-collapse">
            <thead>
              <tr>
                {["№", "Этап", "Что делаем", "По чему видно, что этап завершён"].map((h) => (
                  <th key={h} className={rc}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TRACK.map((k, i) => (
                <tr key={k.key} className={cn(i === nowIdx && "bg-[#ffb020]/18")}>
                  <td className={rc}>{i + 1}</td>
                  <td className={rc}>
                    <b>{k.label}</b>
                  </td>
                  <td className={rc}>{k.what || "—"}</td>
                  <td className={rc}>{k.done || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <div className="relative mb-3 grid grid-cols-1 before:absolute before:top-1.5 before:bottom-1.5 before:left-1.5 before:w-0.5 before:bg-linear-to-b before:from-glow before:to-[#34568c] md:grid-cols-6 md:before:top-1.5 md:before:right-1.5 md:before:bottom-auto md:before:h-0.5 md:before:w-auto md:before:bg-linear-to-r">
        <Node label="Система и участок">{s?.area || "—"}</Node>
        <Node label="Последняя завершённая работа">{s?.last_done || "—"}</Node>
        <Node label="Остановились на" now>
          {s?.stopped_at || "—"}
        </Node>
        <Node label="Следующий шаг">{s?.next_step || "—"}</Node>
        <Node label="Ответственный">{s?.resp ? <UserName id={s.resp} /> : "—"}</Node>
        <Node label="Срок">{s?.due ? <DateText value={s.due} /> : "—"}</Node>
      </div>
      <div className="mb-2.5 grid gap-3 md:grid-cols-2">
        <div>
          <small className="block text-xs text-[#9db0cc]">Причина остановки</small>
          {orDash(s?.reason)}
        </div>
        <div>
          <small className="block text-xs text-[#9db0cc]">Что требуется для продолжения</small>
          {orDash(s?.need)}
        </div>
      </div>
      {s && (
        <div className="flex flex-wrap gap-x-4.5 gap-y-1.5 text-[13px] text-[#b3c2da]">
          <span>
            Обновил(а) {s.updated_by ? <UserName id={s.updated_by} /> : "—"},{" "}
            <DateText value={s.updated_at} time />
          </span>
          {s.source && <span>Источник: {s.source}</span>}
        </div>
      )}
    </section>
  );
}

const rc = "border-b border-[#34568c] px-2 py-1.5 text-left align-top";
