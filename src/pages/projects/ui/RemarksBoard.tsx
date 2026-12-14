import { useState } from "react";
import { UserName } from "@/entities/employee";
import { useMe } from "@/entities/session";
import {
  commentQueries,
  remarkQueries,
  remarkStatuses,
  siteTone,
  type ProjectComment,
  type Remark,
} from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { cn } from "@/shared/lib/cn";
import { Alert, Card, CardTitle, DateText, StatusBadge } from "@/shared/ui";
import { InlineCreate, RecordEditButton } from "@/widgets/dictionary";
import { commentConfig, remarkConfig } from "@/widgets/site-work";
import { useProject } from "../model/context";

type Filter = "all" | "open" | "mine";
const filters: [Filter, string][] = [
  ["all", "Все"],
  ["open", "Открытые"],
  ["mine", "Назначены мне"],
];

/** «Замечания» как на бэкенде: фильтр-кнопки, список, форма сразу под ним и комментарии. */
export function RemarksBoard() {
  const p = useProject();
  const { data: me } = useMe();
  const [filter, setFilter] = useState<Filter>("all");
  const { data, error, isLoading } = remarkQueries.useList({
    ...LOOKUP_PAGE,
    project: p.id,
    ordering: "-created_at",
  });
  const all = data?.results ?? [];
  const rows = all.filter((r) =>
    filter === "open" ? r.status !== "closed" : filter === "mine" ? r.executor === me?.id : true,
  );

  return (
    <>
      <Card>
        <CardTitle>Замечания</CardTitle>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {filters.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={cn(
                "rounded-full border px-3 py-1 text-[13px] font-medium transition-colors",
                filter === k
                  ? "border-green bg-green text-white"
                  : "border-line text-ink hover:bg-surface2",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {error ? (
          <Alert>{getErrorMessage(error)}</Alert>
        ) : isLoading ? (
          <div className="h-16 animate-pulse rounded-ctl bg-surface2" />
        ) : !rows.length ? (
          <p className="text-sm text-muted">Замечаний нет</p>
        ) : (
          <div className="divide-y divide-line">
            {rows.map((r) => (
              <RemarkRow key={r.id} r={r} />
            ))}
          </div>
        )}
      </Card>
      <InlineCreate
        title="Новое замечание"
        config={remarkConfig}
        queries={remarkQueries}
        fixed={{ project: p.id }}
        only={["text", "system", "area", "link", "executor", "due"]}
        submitLabel="Добавить замечание"
      />
      <Comments project={p.id} />
    </>
  );
}

function RemarkRow({ r }: { r: Remark }) {
  const meta = [r.system, r.area].filter(Boolean).join(" · ");
  return (
    <div className="flex flex-wrap items-start gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="text-sm whitespace-pre-line">{r.text}</div>
        <div className="mt-0.5 text-[12.5px] text-muted">
          {meta && <>{meta} · </>}
          {r.executor ? (
            <>
              исполнитель <UserName id={r.executor} />
            </>
          ) : (
            "без исполнителя"
          )}
          {r.due && (
            <>
              {" "}
              · срок <DateText value={r.due} />
            </>
          )}
        </div>
        {r.reply && <div className="mt-1 text-[13px] text-info">Ответ: {r.reply}</div>}
      </div>
      <StatusBadge options={remarkStatuses} tones={siteTone} code={r.status} />
      <RecordEditButton config={remarkConfig} queries={remarkQueries} item={r} />
    </div>
  );
}

function Comments({ project }: { project: number }) {
  const { data } = commentQueries.useList({ ...LOOKUP_PAGE, project, ordering: "-created_at" });
  const list: ProjectComment[] = data?.results ?? [];
  return (
    <>
      <InlineCreate
        title="Комментарии"
        config={commentConfig}
        queries={commentQueries}
        fixed={{ project }}
        submitLabel="Отправить"
      />
      {list.length > 0 && (
        <Card className="divide-y divide-line py-1">
          {list.slice(0, 20).map((c) => (
            <div key={c.id} className="py-2.5">
              <div className="text-[12.5px] text-muted">
                {c.author ? <UserName id={c.author} /> : "—"} ·{" "}
                <DateText value={c.created_at} time />
              </div>
              <div className="text-sm whitespace-pre-line">{c.text}</div>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
