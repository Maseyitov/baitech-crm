import type { ReactNode } from "react";
import { Link } from "react-router";
import dayjs from "dayjs";
import { Check } from "lucide-react";
import {
  ProjectLink,
  projectQueries,
  projectStatuses,
  projectTone,
  useProjectSummary,
  type Project,
} from "@/entities/project";
import { hasAnyPermission, hasPermission, type User } from "@/entities/session";
import { taskQueries } from "@/entities/site";
import { navGroups } from "@/shared/config/sections";
import { cn } from "@/shared/lib/cn";
import { DateText, Ring, StatusBadge } from "@/shared/ui";

const ACTIVE = ["preparation", "in_work", "handover"];
const DONE = ["done", "confirmed"];

/** Карточка блока профиля: заголовок, ссылка «Все →» и содержимое. */
export function Block({
  title,
  to,
  children,
  className,
}: {
  title: string;
  to?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-card sm:px-5",
        className,
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-[15px]">{title}</h3>
        {to && (
          <Link to={to} className="text-[13px] font-semibold text-green hover:underline">
            Все →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-12 items-center gap-3 border-t border-line py-2 first:border-0">
    {children}
  </div>
);

const Quiet = ({ children }: { children: ReactNode }) => (
  <p className="py-2 text-sm text-muted">{children}</p>
);

function ProjectRow({ p }: { p: Project }) {
  const { data } = useProjectSummary(p.id);
  return (
    <Row>
      <Link
        to={`/projects/${p.id}`}
        className="min-w-0 flex-1 truncate text-sm font-medium hover:text-green"
        title={p.name}
      >
        {p.name}
      </Link>
      <StatusBadge options={projectStatuses} tones={projectTone} code={p.status} />
      <Ring value={data?.readiness?.v} size={44} />
    </Row>
  );
}

/** Объекты, где человек руководитель проекта; если таких нет — активные объекты из его доступа. */
export function MyProjects({ me }: { me: User }) {
  const { data } = projectQueries.useList({ ordering: "-updated_at", page_size: 100 });
  const active = data?.results.filter((p) => ACTIVE.includes(p.status)) ?? [];
  const mine = active.filter((p) => p.pm === me.id);
  const list = (mine.length ? mine : active).slice(0, 5);
  return (
    <Block title="Мои объекты" to="/projects">
      {data && list.length === 0 && <Quiet>Активных объектов пока нет.</Quiet>}
      {list.map((p) => (
        <ProjectRow key={p.id} p={p} />
      ))}
    </Block>
  );
}

export function MyTasks({ me }: { me: User }) {
  const { data } = taskQueries.useList({ assignee: me.id, ordering: "due", page_size: 50 });
  const tasks = data?.results.filter((t) => !DONE.includes(t.status)).slice(0, 5) ?? [];
  const today = dayjs().format("YYYY-MM-DD");
  return (
    <Block title="Мои ближайшие задачи" to="/tasks/list">
      {data && tasks.length === 0 && <Quiet>Свободно. Задач на вас нет.</Quiet>}
      {tasks.map((t) => {
        const late = !!t.due && t.due < today;
        return (
          <Row key={t.id}>
            <span className={cn("size-2 flex-none rounded-full bg-green", late && "bg-bad")} />
            <span className="min-w-0 flex-1 text-sm">
              <span className="block truncate">{t.title}</span>
              <small className="block text-xs text-muted">
                <ProjectLink id={t.project} className="block max-w-full min-w-0 truncate" />
              </small>
            </span>
            {t.due && (
              <span
                className={cn(
                  "flex-none rounded-full px-2 py-0.5 text-xs tabular-nums",
                  late ? "bg-bad-soft font-semibold text-bad" : "text-muted",
                )}
              >
                {late ? "просрочено" : <DateText value={t.due} />}
              </span>
            )}
          </Row>
        );
      })}
    </Block>
  );
}

/** Разделы, которые открыты по правам (общие разделы без прав не показываем). */
export function MyAccess({ me }: { me: User }) {
  const items = navGroups
    .flatMap((g) => g.items)
    .filter((s) => s.perm || s.anyPerm)
    .filter(
      (s) => hasPermission(me, s.perm ?? []) && (!s.anyPerm || hasAnyPermission(me, s.anyPerm)),
    );
  return (
    <Block title="Мои доступы">
      {items.length === 0 ? (
        <Quiet>Открыты только общие разделы. Остальные откроет основатель.</Quiet>
      ) : (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {items.map((s) => (
            <Link
              key={s.path}
              to={s.path}
              className="inline-flex items-center gap-1 rounded-full border border-ok-line bg-ok-soft px-2.5 py-1 text-[12.5px] font-semibold text-ok transition-colors hover:border-ok"
            >
              <Check size={13} /> {s.title}
            </Link>
          ))}
        </div>
      )}
    </Block>
  );
}
