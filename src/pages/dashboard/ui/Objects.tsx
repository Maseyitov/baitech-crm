import { useEffect, useState } from "react";
import { Link } from "react-router";
import dayjs from "dayjs";
import { labelOf } from "@/entities/meta";
import { projectStatuses, type Project, type ProjectSummary } from "@/entities/project";
import { cn } from "@/shared/lib/cn";
import { dxCard, spotlightMove } from "@/shared/lib/motion";
import { Reveal } from "@/shared/ui";

/** Полоса готовности: растёт от нуля после появления карточки. */
function Bar({ value }: { value: number }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setW(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line">
      <i
        className="block h-full rounded-full bg-linear-to-r from-green to-glow transition-[width] delay-300 duration-[1300ms] ease-[cubic-bezier(.2,.7,.2,1)]"
        style={{ width: `${w}%` }}
      />
    </span>
  );
}

function ObjectCard({ p, s }: { p: Project; s: ProjectSummary | undefined }) {
  const late = !!p.plan_end && p.plan_end < dayjs().format("YYYY-MM-DD");
  const ready = s?.readiness?.v;
  return (
    <Link
      to={`/projects/${p.id}`}
      onPointerMove={spotlightMove}
      className={cn(dxCard(true), "flex min-h-[176px] flex-col gap-1.5", late && "border-bad/40")}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11.5px] font-bold tracking-[0.04em] text-green uppercase">
          {labelOf(projectStatuses, p.status)}
        </span>
        {late && (
          <span className="rounded-full bg-bad-soft px-2.5 py-0.5 text-[11.5px] font-bold text-bad">
            просрочен
          </span>
        )}
      </div>
      <h4 className="text-[16.5px] leading-tight">{p.name}</h4>
      <p className="m-0 flex-1 text-[13px] text-muted">{p.customer}</p>
      <Bar value={ready ?? 0} />
      <div className="flex justify-between text-[12.5px] text-muted">
        <span>
          Готовность: <b className="text-ink">{ready == null ? "—" : `${ready}%`}</b>
        </span>
        {s && (
          <span>
            Принято{" "}
            <b className="text-ink">
              {s.trials.accepted}/{s.trials.total}
            </b>
          </span>
        )}
      </div>
    </Link>
  );
}

/** «Объекты»: карточки объектов в работе, как dx-proj у бэкенда. */
export function Objects({
  items,
  summaryOf,
}: {
  items: Project[];
  summaryOf: (id: number) => ProjectSummary | undefined;
}) {
  return (
    <section>
      <div className="mx-0.5 mt-1.5 flex items-center justify-between gap-2.5">
        <h2 className="text-xl tracking-[-0.01em]">Объекты</h2>
        <Link to="/projects" className="text-[13px] font-semibold text-green hover:underline">
          Все объекты →
        </Link>
      </div>
      <div className="mt-3 grid gap-3.5 sm:grid-cols-[repeat(auto-fill,minmax(290px,1fr))]">
        {items.length === 0 && <p className="text-sm text-muted">Объектов в работе пока нет.</p>}
        {items.map((p, i) => (
          <Reveal key={p.id} index={i}>
            <ObjectCard p={p} s={summaryOf(p.id)} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
