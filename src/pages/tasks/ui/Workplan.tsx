import { Link, useSearchParams } from "react-router";
import dayjs from "dayjs";
import { planItemQueries, type PlanItem } from "@/entities/plan";
import { projectQueries } from "@/entities/project";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { cn } from "@/shared/lib/cn";
import { Alert, Card } from "@/shared/ui";
import { gprStats, type GprStats } from "./stats";

const d = (v: string | null) => (v ? dayjs(v).format("DD.MM.YYYY") : "—");

function Bar({ percent }: { percent: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-track">
      <div
        className="h-full rounded-full bg-green transition-[width] duration-700"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function GprCard({ id, name, s }: { id: number; name: string; s: GprStats }) {
  return (
    <Link
      to={`/projects/${id}/gpr`}
      className="group block rounded-card border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-green/50"
    >
      <h3 className="font-head text-[15px] leading-snug font-bold group-hover:text-green">
        {name}
      </h3>
      {s.count ? (
        <>
          <div className="mt-1 text-[13px] text-muted">
            {d(s.start)} — {d(s.end)}
          </div>
          <div className="my-2.5">
            <Bar percent={s.percent} />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px]">
            <b className="text-[15px] tabular-nums">{s.percent}%</b>
            <span className="text-muted">
              Работ: <b className="text-ink">{s.count}</b>
            </span>
            <span className="text-muted">
              В работе: <b className="text-ink">{s.inProgress}</b>
            </span>
            <span className="text-muted">
              Выполнено: <b className="text-ink">{s.done}</b>
            </span>
            {s.late > 0 && <span className="font-semibold text-bad">Отстаёт: {s.late}</span>}
          </div>
        </>
      ) : (
        <p className="mt-2 text-[13px] text-muted">График не заполнен</p>
      )}
    </Link>
  );
}

/** «График производственных работ» по всем объектам, как ops/workplan.html у бэкенда. */
export function Workplan() {
  const [params, setParams] = useSearchParams();
  const list = params.get("v") === "list";
  const projects = projectQueries.useList({ ...LOOKUP_PAGE, ordering: "name" });
  const items = planItemQueries.useList({ page_size: 2000 });

  const byProject = new Map<number, PlanItem[]>();
  for (const i of items.data?.results ?? [])
    byProject.set(i.project, [...(byProject.get(i.project) ?? []), i]);
  const cards = (projects.data?.results ?? []).map((p) => ({
    p,
    s: gprStats(byProject.get(p.id) ?? []),
  }));
  const error = projects.error ?? items.error;
  const loading = projects.isPending || items.isPending;

  const seg = (on: boolean) =>
    cn(
      "min-h-8 cursor-pointer px-3.5 text-[13px] font-semibold transition-colors",
      on ? "bg-green text-white" : "bg-surface text-ink hover:bg-surface2",
    );
  const setView = (v: "cards" | "list") =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (v === "list") next.set("v", "list");
        else next.delete("v");
        return next;
      },
      { replace: true },
    );

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-3">
        <p className="min-w-0 flex-1 text-sm text-muted">
          Ход работ по каждому объекту: сроки, готовность и отставание.
        </p>
        <div
          role="group"
          aria-label="Вид"
          className="inline-flex overflow-hidden rounded-full border border-line"
        >
          <button type="button" className={seg(!list)} onClick={() => setView("cards")}>
            Карточки
          </button>
          <button type="button" className={seg(list)} onClick={() => setView("list")}>
            Список
          </button>
        </div>
      </div>

      {error ? (
        <Alert>{getErrorMessage(error)}</Alert>
      ) : loading ? (
        <div className="grid gap-3.5 sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-card bg-surface" />
          ))}
        </div>
      ) : cards.length === 0 ? (
        <Card className="py-8 text-center font-semibold">Объектов нет</Card>
      ) : list ? (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface2 text-left text-[12.5px] whitespace-nowrap text-muted">
                  {["Объект", "Период", "Работ", "Готовность", "Отстаёт"].map((h) => (
                    <th key={h} className="border-b border-line px-3 py-2.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cards.map(({ p, s }) => (
                  <tr key={p.id} className="border-b border-row last:border-0 hover:bg-row-hover">
                    <th scope="row" className="px-3 py-2.5 text-left font-semibold">
                      <Link to={`/projects/${p.id}/gpr`} className="text-navy hover:text-green">
                        {p.name}
                      </Link>
                    </th>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {s.start ? `${d(s.start)} — ${d(s.end)}` : "—"}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">{s.count}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex min-w-36 items-center gap-2">
                        <div className="flex-1">
                          <Bar percent={s.percent} />
                        </div>
                        <span className="tabular-nums">{s.percent}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {s.late ? <b className="text-bad">{s.late}</b> : 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
          {cards.map(({ p, s }) => (
            <GprCard key={p.id} id={p.id} name={p.name} s={s} />
          ))}
        </div>
      )}
    </div>
  );
}
