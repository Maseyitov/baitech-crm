import { Link } from "react-router";
import { UserName } from "@/entities/employee";
import type { PlanItem } from "@/entities/plan";
import { ProjectLink } from "@/entities/project";
import { eventQueries } from "@/entities/site";
import type { Paginated } from "@/shared/api";
import { dxCard, spotlightMove } from "@/shared/lib/motion";
import { DateText, Reveal } from "@/shared/ui";

/** «Требует внимания»: объёмы, которые ждут проверки. */
function NeedsAttention({ review }: { review: Paginated<PlanItem> | undefined }) {
  const items = review?.results ?? [];
  return (
    <div className={dxCard()} onPointerMove={spotlightMove}>
      <h3 className="mb-3 text-[15px]">Требует внимания</h3>
      <p className="mt-2.5 mb-0.5 font-head text-[11.5px] font-bold tracking-[0.06em] text-muted uppercase">
        Ждут проверки
      </p>
      {review && items.length === 0 && (
        <p className="my-1.5 text-sm text-muted">Ничего не ждёт проверки.</p>
      )}
      {items.map((it) => (
        <div
          key={it.id}
          className="flex items-center gap-3 rounded-[10px] border-t border-line px-1.5 py-2.5 transition-[background-color,padding] first:border-0 hover:bg-surface2 hover:pl-3"
        >
          <span className="size-[9px] flex-none rounded-full bg-[#e8a317]" />
          <span className="min-w-0 flex-1 text-sm">
            {it.title}
            <small className="mt-px block text-xs text-muted">
              <ProjectLink id={it.project} />
            </small>
          </span>
          <Link
            to={`/projects/${it.project}/plan`}
            className="rounded-full bg-warn-soft px-2.5 py-0.5 text-xs font-semibold text-warn hover:brightness-95"
          >
            проверить
          </Link>
        </div>
      ))}
    </div>
  );
}

/** «Последние события»: лента с точками на линии, как dx-feed у бэкенда. */
function RecentEvents() {
  const { data } = eventQueries.useList({ ordering: "-at", page_size: 6 });
  return (
    <div className={dxCard()} onPointerMove={spotlightMove}>
      <h3 className="mb-3 text-[15px]">Последние события</h3>
      {data?.results.length === 0 && <p className="my-1.5 text-sm text-muted">Событий пока нет.</p>}
      <div className="pl-1">
        {data?.results.map((e) => (
          <div key={e.id} className="relative border-l-2 border-line py-2 pl-3.5 text-[13.5px]">
            <i className="absolute top-[13px] -left-1.5 size-2.5 rounded-full border-2 border-green bg-surface" />
            <b className="block font-semibold">{e.text}</b>
            <small className="block text-xs text-muted">
              <span className="text-green [&_a]:text-green">
                <ProjectLink id={e.project} />
              </span>{" "}
              · <UserName id={e.user} /> · <DateText value={e.at} time />
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AttentionRow({ review }: { review: Paginated<PlanItem> | undefined }) {
  return (
    <div className="grid gap-3.5 lg:grid-cols-[1.2fr_1fr]">
      <Reveal>
        <NeedsAttention review={review} />
      </Reveal>
      <Reveal index={1}>
        <RecentEvents />
      </Reveal>
    </div>
  );
}
