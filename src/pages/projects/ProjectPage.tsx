import { useState } from "react";
import dayjs from "dayjs";
import { Link, Outlet, useLocation, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { ChevronLeft, MessageSquare } from "lucide-react";
import { projectQueries, projectStatuses, type Project } from "@/entities/project";
import { useMe } from "@/entities/session";
import { getErrorMessage, statusOf } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { Alert, Button, Card, Empty, Tabs } from "@/shared/ui";
import { RecordEditButton } from "@/widgets/dictionary";
import { projectConfig } from "./configs";
import { bkBtn, useFormFromHash } from "./model/bk";
import type { ProjectOutlet, ProjectTabDef } from "./model/context";

/** Шапка «Главного» как у бэкенда (.obj-head): назад, название, код и заказчик, статус, кнопки. */
function ObjHead({
  p,
  perms,
  slot,
}: {
  p: Project;
  perms: string[];
  slot: (el: HTMLDivElement | null) => void;
}) {
  const navigate = useNavigate();
  const remove = projectQueries.useRemove();
  const label = projectStatuses.find((s) => s.code === p.status)?.label ?? p.status;
  return (
    <div ref={slot} className="flex items-center gap-3 max-md:flex-wrap">
      <Link
        to="/projects"
        aria-label="Назад"
        className="grid size-11 flex-none place-items-center rounded-[7px] hover:bg-surface2"
      >
        <ChevronLeft size={20} />
      </Link>
      <div className="min-w-0 flex-1 max-md:basis-[calc(100%-3.5rem)]">
        <h1 className="font-head text-[22px] leading-tight font-bold max-sm:text-[19px]">
          {p.name}
        </h1>
        <div className="text-[13px] text-muted">
          {p.code}
          {p.code && p.customer && ", "}
          {p.customer}
        </div>
      </div>
      <span
        className={cn(
          "rounded-full border border-line bg-surface2 px-2.5 py-0.5 text-[12.5px] font-[550] whitespace-nowrap text-muted",
          p.status === "in_work" && "border-[#E8CF98] bg-warn-soft text-warn",
          p.status === "done" && "border-[#B5DDC3] bg-ok-soft text-ok",
        )}
      >
        {label}
      </span>
      <span className="text-[13px] whitespace-nowrap text-muted">
        на {dayjs(p.updated_at).format("DD.MM.YYYY")}
      </span>
      <Link to="chat">
        <Button className={bkBtn}>
          <MessageSquare size={14} /> Чат
        </Button>
      </Link>
      <RecordEditButton
        config={projectConfig}
        queries={projectQueries}
        item={p}
        icon={false}
        className={bkBtn}
      />
      {perms.includes("projects.delete") && (
        <Button
          className={cn(bkBtn, "text-bad")}
          disabled={remove.isPending}
          onClick={() => {
            if (!confirm(`Удалить объект «${p.name}»?`)) return;
            remove.mutate(p.id, {
              onSuccess: () => {
                toast.success("Объект удалён");
                navigate("/projects");
              },
              onError: (e) => toast.error(getErrorMessage(e)),
            });
          }}
        >
          Удалить
        </Button>
      )}
    </div>
  );
}

/**
 * Карточка объекта как на бэкенде (projects/detail.html): шапка — только название
 * (под ним подзаголовок вкладки, справа её кнопка), полоса вкладок, содержимое вкладки.
 */
export function ProjectPage({ tabs }: { tabs: ProjectTabDef[] }) {
  const id = Number(useParams().id);
  const { data: p, isLoading, error } = projectQueries.useItem(id);
  const { data: me } = useMe();
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const { pathname, hash } = useLocation();
  useFormFromHash(hash, pathname);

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
  const main = pathname.replace(/\/+$/, "") === base;

  return (
    <div className="space-y-3.5">
      {main ? (
        <ObjHead p={p} perms={me?.permissions ?? []} slot={setSlot} />
      ) : (
        <Card className="relative overflow-hidden border-t-4 border-t-accent-line">
          <div ref={setSlot} className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="min-w-0 flex-1 font-head text-[22px] leading-tight font-bold text-navy">
              {p.name}
            </h1>
          </div>
        </Card>
      )}
      <Tabs
        items={allowed.map((t) => ({
          to: t.path ? `${base}/${t.path}` : base,
          label: t.label,
          end: !t.path,
        }))}
      />
      <div key={pathname} className="tab-in space-y-3.5">
        <Outlet context={ctx} />
      </div>
    </div>
  );
}
