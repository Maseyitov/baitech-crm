import { Link, Outlet, useParams } from "react-router";
import { projectQueries, projectStatuses, projectTone } from "@/entities/project";
import { useMe } from "@/entities/session";
import { getErrorMessage, statusOf } from "@/shared/api";
import { Alert, Card, DateText, Empty, StatusBadge, Tabs } from "@/shared/ui";
import { RecordEditButton } from "@/widgets/dictionary";
import { projectConfig } from "./configs";
import type { ProjectTabDef } from "./model/context";

/**
 * Карточка объекта как на бэкенде: шапка с названием, полоса вкладок
 * (Главное, ГПР, Договоры, Смета, …) и содержимое вкладки по адресу /projects/:id/<вкладка>.
 */
export function ProjectPage({ tabs }: { tabs: ProjectTabDef[] }) {
  const id = Number(useParams().id);
  const { data: p, isLoading, error } = projectQueries.useItem(id);
  const { data: me } = useMe();

  if (isLoading) return <Card className="h-40 animate-pulse" />;
  if (error || !p)
    return (
      <Card>
        {statusOf(error) === 404 ? (
          <Empty title="Объект не найден">Возможно, его удалили или он вам не виден.</Empty>
        ) : (
          <Alert>{getErrorMessage(error)}</Alert>
        )}
      </Card>
    );

  const base = `/projects/${id}`;
  const allowed = tabs.filter((t) => !t.perm || me?.permissions.includes(t.perm));

  return (
    <div className="space-y-3.5">
      <Card className="relative overflow-hidden border-t-3 border-t-accent-line">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-head text-[22px] leading-tight font-bold text-navy">{p.name}</h2>
            <div className="mt-1 text-[13px] text-muted">
              {[p.code, p.customer].filter(Boolean).join(" · ")}
              {p.address && <> · {p.address}</>}
            </div>
          </div>
          <StatusBadge options={projectStatuses} tones={projectTone} code={p.status} />
          <span className="text-[13px] text-muted">
            на <DateText value={p.updated_at} />
          </span>
          <RecordEditButton config={projectConfig} queries={projectQueries} item={p} />
        </div>
        {p.status_reason && <p className="mt-2 text-sm text-warn">{p.status_reason}</p>}
      </Card>
      <Tabs
        items={allowed.map((t) => ({
          to: t.path ? `${base}/${t.path}` : base,
          label: t.label,
          end: !t.path,
        }))}
      />
      <div key={id} className="page-in space-y-3.5">
        <Outlet context={p} />
      </div>
      <Link to="/projects" className="inline-block text-sm text-info hover:text-green">
        ← К списку проектов
      </Link>
    </div>
  );
}
