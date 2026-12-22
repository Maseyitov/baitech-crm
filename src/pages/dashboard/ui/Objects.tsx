import { useState } from "react";
import { Link } from "react-router";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import { UserName } from "@/entities/employee";
import { objectSystemQueries } from "@/entities/project";
import { currentStage, DONE, stageQueries, systemProgressQueries, TRACK } from "@/entities/site";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { dxCard, spotlightMove } from "@/shared/lib/motion";
import { Reveal } from "@/shared/ui";
import type { Health, ObjectRow } from "../model/useDashboardData";

const HEAD: Record<Health, string> = {
  late: "from-[#991b1b] to-[#f05252]",
  attention: "from-[#b45309] to-[#f59e0b]",
  ok: "from-[#1d4ed8] to-[#22c47a]",
};
const CHIP: Record<Health, string> = {
  late: "text-[#b91c1c]",
  attention: "text-[#a16207]",
  ok: "text-[#15803d]",
};

function chipText(r: ObjectRow) {
  if (r.health === "late") return `Отставание, дней: ${r.lateDays}`;
  if (r.health === "attention") return `Препятствия: ${r.blockers}`;
  return "По графику";
}

/** Этап из 12: номер, название и полоса из 12 делений. */
function Stage({ project }: { project: number }) {
  const { data } = stageQueries.useList({ ...LOOKUP_PAGE, project });
  if (!data) return <div className="mt-2.5 h-[62px] animate-pulse rounded-xl bg-surface2" />;
  const idx = currentStage(data.results);
  const byKey = new Map(data.results.map((x) => [x.key, x.status]));
  return (
    <div className="mt-2.5 rounded-xl border border-line bg-surface px-2.5 py-2">
      <span className="block text-[12px] text-muted">{`Этап: ${idx + 1} / ${TRACK.length}`}</span>
      <b className="block text-[13px] leading-snug">{TRACK[idx]?.label}</b>
      <span className="mt-1.5 grid grid-cols-12 gap-[3px]" aria-hidden>
        {TRACK.map((k, i) => (
          <i
            key={k.key}
            className={cn(
              "h-1.5 rounded-full bg-line",
              i < idx && DONE.has(byKey.get(k.key) ?? "") && "bg-green",
              i < idx && !DONE.has(byKey.get(k.key) ?? "") && "bg-green/50",
              i === idx && "bg-[#ffb020] shadow-[0_0_0_2px_rgb(255_176_32/0.3)]",
            )}
          />
        ))}
      </span>
    </div>
  );
}

const sysTone = (v: number) =>
  v >= 85 ? "bg-green" : v >= 50 ? "bg-info" : v >= 25 ? "bg-warn" : "bg-bad";

/** Готовность по системам объекта: столбик на систему. */
function Systems({ project, progress }: { project: number; progress: Map<number, number> }) {
  const { data } = objectSystemQueries.useList({ ...LOOKUP_PAGE, project, ordering: "name" });
  const list = data?.results ?? [];
  if (data && list.length === 0)
    return <p className="mt-2.5 text-[12px] text-muted">Системы не заведены</p>;
  return (
    <div className="mt-2.5">
      <span className="text-[12px] text-muted">Системы</span>
      <div className="mt-1 flex gap-[3px]">
        {list.map((s) => {
          const v = progress.get(s.id) ?? 0;
          return (
            <span
              key={s.id}
              title={`${s.name}: ${v}%`}
              className="flex min-w-0 flex-1 flex-col items-center"
            >
              <span className="relative h-[22px] w-full overflow-hidden rounded-[5px] bg-line">
                <i
                  className={cn("absolute inset-x-0 bottom-0", sysTone(v))}
                  style={{ height: `${v}%` }}
                />
              </span>
              <small className="mt-0.5 w-full truncate text-center text-[9.5px] text-muted">
                {s.name}
              </small>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function ObjectCard({ r, progress }: { r: ObjectRow; progress: Map<number, number> }) {
  const { p } = r;
  return (
    <Link
      to={`/projects/${p.id}`}
      onPointerMove={spotlightMove}
      className={cn(dxCard(true), "flex flex-col bg-surface2 p-3")}
    >
      <div
        className={cn("relative h-[64px] overflow-hidden rounded-xl bg-linear-135", HEAD[r.health])}
      >
        <span
          className={cn(
            "absolute top-2 left-2 rounded-full bg-white/92 px-2.5 py-0.5 text-[11.5px] font-bold",
            CHIP[r.health],
          )}
        >
          {chipText(r)}
        </span>
        <b className="absolute right-2.5 bottom-1 font-head text-[26px] text-white [text-shadow:0_2px_10px_rgb(0_0_0/.3)]">
          {r.ready == null ? "—" : `${r.ready}%`}
        </b>
      </div>
      <b className="mt-2.5 block leading-tight">{p.name}</b>
      <small className="text-[12px] text-muted">
        {p.pm ? <UserName id={p.pm} /> : "Руководитель не назначен"}
        {p.plan_end && (
          <>
            {" · "}
            {`Сдача: ${dayjs(p.plan_end).locale("ru").format("D MMM").replace(".", "")}`}
          </>
        )}
      </small>
      <Stage project={p.id} />
      <Systems project={p.id} progress={progress} />
    </Link>
  );
}

/** «Объекты»: сначала отстающие и с препятствиями. */
export function Objects({ rows, problems }: { rows: ObjectRow[]; problems: number }) {
  const [all, setAll] = useState(false);
  const { data: prog } = systemProgressQueries.useList(LOOKUP_PAGE);
  const progress = new Map(prog?.results.map((x) => [x.system, x.progress]));
  const list = (all || problems === 0 ? rows : rows.filter((r) => r.health !== "ok")).slice(0, 6);
  const chip = "cursor-pointer rounded-full px-2.5 py-0.5 text-[12px] font-bold transition";
  return (
    <section className={cn(dxCard(), "h-auto")}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <h3 className="text-[15px]">
          Объекты{" "}
          <span className="ml-1 font-sans text-[12.5px] font-normal text-muted">
            сначала проблемные
          </span>
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {problems > 0 && (
            <button
              type="button"
              onClick={() => setAll(false)}
              aria-pressed={!all}
              className={cn(chip, !all ? "bg-bad-soft text-bad" : "text-muted hover:bg-surface2")}
            >
              {`Проблемные · ${problems}`}
            </button>
          )}
          <button
            type="button"
            onClick={() => setAll(true)}
            aria-pressed={all || problems === 0}
            className={cn(
              chip,
              all || problems === 0 ? "bg-surface2 text-ink" : "text-muted hover:bg-surface2",
            )}
          >
            {`Все · ${rows.length}`}
          </button>
          <Link
            to="/projects"
            className="ml-1 text-[13px] font-semibold text-green hover:underline"
          >
            Все объекты →
          </Link>
        </div>
      </div>
      {rows.length === 0 && <p className="text-sm text-muted">Объектов в работе пока нет.</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((r, i) => (
          <Reveal key={r.p.id} index={i}>
            <ObjectCard r={r} progress={progress} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
