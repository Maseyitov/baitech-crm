import { CalendarClock, CheckCircle2 } from "lucide-react";
import { useMe } from "@/entities/session";
import { siteTone, taskQueries, taskStatuses } from "@/entities/site";
import { ProjectLink } from "@/entities/project";
import { getErrorMessage } from "@/shared/api";
import { Alert, Card, DueDate, StatusBadge } from "@/shared/ui";
import { RecordCreateButton, RecordEditButton } from "@/widgets/dictionary";
import { taskConfig } from "@/widgets/site-work";

const DONE = new Set(["done", "confirmed"]);

/** «Задачи» как ops/my_tasks.html у бэкенда: только задачи, назначенные на меня. */
export function MyTasks() {
  const { data: me } = useMe();
  const { data, isPending, error } = taskQueries.useList(
    { assignee: me?.id, ordering: "due", page_size: 200 },
    { enabled: !!me },
  );
  // Если сервер не умеет фильтровать по исполнителю — отфильтруем сами.
  const tasks = (data?.results ?? []).filter((t) => !me || t.assignee === me.id);
  const open = tasks.filter((t) => !DONE.has(t.status));
  const done = tasks.filter((t) => DONE.has(t.status));

  return (
    <div className="space-y-3.5">
      <div className="flex justify-end">
        <RecordCreateButton config={taskConfig} queries={taskQueries}>
          Добавить задачу
        </RecordCreateButton>
      </div>
      <Card className="border-t-4 border-t-accent-line">
        <h2 className="font-head text-[22px] leading-tight font-bold">Мои задачи</h2>
        {tasks.length > 0 && (
          <p className="mt-0.5 text-sm text-muted">
            Открытых: {open.length}
            {done.length > 0 && ` · выполнено: ${done.length}`}
          </p>
        )}
      </Card>
      <Card className="p-0">
        {error ? (
          <Alert>{getErrorMessage(error)}</Alert>
        ) : isPending ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 animate-pulse rounded-ctl bg-surface2" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex items-center gap-3 px-4 py-5 text-muted">
            <CheckCircle2 size={20} className="text-green" /> Задач на вас нет
          </div>
        ) : (
          <ul className="divide-y divide-row">
            {[...open, ...done].map((t) => (
              <li
                key={t.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 hover:bg-row-hover"
              >
                <div className="min-w-0 flex-1 basis-64">
                  <b
                    className={
                      DONE.has(t.status) ? "font-semibold text-muted line-through" : "font-semibold"
                    }
                  >
                    {t.title}
                  </b>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
                    {t.project && <ProjectLink id={t.project} />}
                    {[t.system, t.area].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm">
                  <CalendarClock size={15} className="text-muted" />
                  <DueDate value={t.due} done={DONE.has(t.status)} />
                </span>
                <StatusBadge options={taskStatuses} tones={siteTone} code={t.status} />
                <RecordEditButton config={taskConfig} queries={taskQueries} item={t} compact />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
