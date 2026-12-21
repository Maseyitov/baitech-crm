import { useState } from "react";
import { Link } from "react-router";
import { Check, CircleAlert } from "lucide-react";
import {
  projectQueries,
  projectStatuses,
  projectTone,
  useProjectSummary,
  type Project,
} from "@/entities/project";
import { blockerQueries, projectStateQueries, type ProjectState } from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import {
  Alert,
  Card,
  DateText,
  Empty,
  Pagination,
  Ring,
  SearchInput,
  StatusBadge,
} from "@/shared/ui";
import { RecordCreateButton } from "@/widgets/dictionary";
import { projectConfig } from "../configs";

const PAGE = 24;

function ProjectCard({
  p,
  state,
  blockers,
}: {
  p: Project;
  state?: ProjectState;
  blockers: number;
}) {
  const { data: summary } = useProjectSummary(p.id);
  return (
    <Link
      to={`/projects/${p.id}`}
      className="relative flex flex-col gap-2 overflow-hidden rounded-2xl border border-line bg-surface p-4 pt-[18px] shadow-card transition before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-linear-to-r before:from-green before:to-navy hover:-translate-y-0.5 hover:border-green"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-md bg-accent-soft px-2 py-0.5 font-head text-xs font-bold tracking-[0.04em] text-navy">
          {p.code || "—"}
        </span>
        <StatusBadge options={projectStatuses} tones={projectTone} code={p.status} />
      </div>
      {/* Название и заказчик всегда занимают по две строки — карточки в ряду одинаковые */}
      <h3 className="line-clamp-2 min-h-[2lh] text-[17px] text-navy" title={p.name}>
        {p.name}
      </h3>
      <span
        className={cn(
          "line-clamp-2 min-h-[2lh] text-[13px] text-muted",
          !p.customer && "italic opacity-70",
        )}
        title={p.customer || undefined}
      >
        {p.customer || "Заказчик не указан"}
      </span>
      <div className="my-1 flex flex-1 items-center gap-3.5">
        <Ring value={summary?.readiness?.v} />
        <div className="grid min-w-0 grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-[13.5px]">
          <small className="text-xs text-muted">Этап</small>
          <b className="line-clamp-2 min-w-0 break-words">{state?.stage || "—"}</b>
          <small className="text-xs text-muted">Следующий шаг</small>
          <span className="line-clamp-2 min-w-0 break-words">{state?.next_step || "—"}</span>
          <small className="text-xs text-muted">Срок</small>
          <span>{state?.due ? <DateText value={state.due} /> : "—"}</span>
        </div>
      </div>
      <div className="mt-auto flex flex-wrap gap-1.5">
        {blockers > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-warn-line bg-warn-soft px-2.5 py-0.5 text-[12.5px] font-medium text-warn">
            <CircleAlert size={13} /> препятствий: {blockers}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-ok-line bg-ok-soft px-2.5 py-0.5 text-[12.5px] font-medium text-ok">
            <Check size={13} /> препятствий не записано
          </span>
        )}
      </div>
    </Link>
  );
}

const chip = (on: boolean) =>
  cn(
    "inline-flex min-h-8 cursor-pointer items-center rounded-full border px-3 text-[13px]",
    on ? "border-navy bg-navy font-semibold text-white" : "border-line bg-surface text-ink",
  );

/** Объекты карточками: готовность кольцом, этап и следующий шаг, открытые препятствия. */
export function ProjectCards() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = projectQueries.useList({
    search: search || undefined,
    status: status || undefined,
    ordering: "-created_at",
    page,
    page_size: PAGE,
  });
  // Последнее состояние и открытые препятствия по всем объектам — одним запросом каждое.
  const { data: states } = projectStateQueries.useList({ ...LOOKUP_PAGE, ordering: "updated_at" });
  const { data: blockers } = blockerQueries.useList({ ...LOOKUP_PAGE, status: "open" });
  const stateOf = new Map(states?.results.map((s) => [s.project, s]));
  const blockersOf = new Map<number, number>();
  blockers?.results.forEach((b) => blockersOf.set(b.project, (blockersOf.get(b.project) ?? 0) + 1));

  return (
    <div className="space-y-3">
      <div className="bt-toolbar flex flex-wrap items-center gap-2">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Найти объект"
          className="w-full max-w-[260px] max-sm:max-w-none"
        />
        <div className="bt-actions ml-auto flex flex-wrap gap-2">
          <RecordCreateButton config={projectConfig} queries={projectQueries}>
            Добавить объект
          </RecordCreateButton>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {[{ code: "", label: "Все" }, ...projectStatuses].map((s) => (
          <button
            key={s.code}
            type="button"
            className={chip(status === s.code)}
            onClick={() => {
              setStatus(s.code);
              setPage(1);
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
      {error && <Alert>{getErrorMessage(error)}</Alert>}
      {isLoading && <Card className="h-48 animate-pulse" />}
      {data?.results.length === 0 && (
        <Card>
          <Empty title="Объектов нет">Измените поиск или фильтр.</Empty>
        </Card>
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(310px,1fr))] gap-3.5">
        {data?.results.map((p) => (
          <ProjectCard
            key={p.id}
            p={p}
            state={stateOf.get(p.id)}
            blockers={blockersOf.get(p.id) ?? 0}
          />
        ))}
      </div>
      {data && <Pagination count={data.count} page={page} pageSize={PAGE} onPage={setPage} />}
      <p className="text-[13px] text-muted">
        Кольцо показывает готовность объекта по согласованным весам систем. Прочерк означает, что
        веса не заданы.
      </p>
    </div>
  );
}
