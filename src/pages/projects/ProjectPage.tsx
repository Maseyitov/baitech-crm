import { useState } from "react";
import { Outlet, useParams } from "react-router";
import { projectQueries } from "@/entities/project";
import { useMe } from "@/entities/session";
import { getErrorMessage, statusOf } from "@/shared/api";
import { Alert, Card, Empty, Tabs } from "@/shared/ui";
import type { ProjectOutlet, ProjectTabDef } from "./model/context";

/**
 * Карточка объекта как на бэкенде (projects/detail.html): шапка — только название
 * (под ним подзаголовок вкладки, справа её кнопка), полоса вкладок, содержимое вкладки.
 */
export function ProjectPage({ tabs }: { tabs: ProjectTabDef[] }) {
  const id = Number(useParams().id);
  const { data: p, isLoading, error } = projectQueries.useItem(id);
  const { data: me } = useMe();
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);

  if (isLoading) return <Card className="h-24 animate-pulse" />;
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
  const ctx: ProjectOutlet = { project: p, slot };

  return (
    <div className="space-y-3.5">
      <Card className="relative overflow-hidden border-t-4 border-t-accent-line">
        <div ref={setSlot} className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="min-w-0 flex-1 font-head text-[22px] leading-tight font-bold text-navy">
            {p.name}
          </h1>
        </div>
      </Card>
      <Tabs
        items={allowed.map((t) => ({
          to: t.path ? `${base}/${t.path}` : base,
          label: t.label,
          end: !t.path,
        }))}
      />
      <div key={id} className="page-in space-y-3.5">
        <Outlet context={ctx} />
      </div>
    </div>
  );
}
