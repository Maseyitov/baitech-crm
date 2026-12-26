import type { Channel } from "@/entities/chat";
import { eventTone, type EventTone, type ProjectEvent, type Task } from "@/entities/site";

export interface Notice {
  id: string;
  kind: "chat" | "task" | "event";
  tone: EventTone;
  title: string;
  /** Вторая строка: текст сообщения или пусто (тогда показываем объект). */
  text?: string;
  project?: number | null;
  /** Время для подписи; у задач — срок (дата). */
  at?: string;
  count?: number;
  unread: boolean;
  to: string;
}

/** Что прочитано в этом браузере: события до `seenAt` и отдельные записи. */
export interface ReadState {
  seenAt: number;
  ids: string[];
}

const DONE = ["done", "confirmed"];

/** Куда ведёт событие объекта: вкладка по смыслу текста, если она доступна, иначе сам объект. */
export function eventHref(e: Pick<ProjectEvent, "text" | "money" | "project">, perms: string[]) {
  const base = `/projects/${e.project}`;
  const t = e.text.toLowerCase();
  if (/препятстви/.test(t)) return `${base}/blockers`;
  if (/замечани/.test(t)) return `${base}/remarks`;
  if (/задач/.test(t)) return `${base}/tasks`;
  if ((e.money || /оплат|поступлени|расход/.test(t)) && perms.includes("fin.expenses"))
    return `${base}/finance`;
  return base;
}

/** Собирает уведомления: сообщения, мои задачи со сроком сегодня и раньше, события объектов. */
export function buildNotices({
  channels,
  tasks,
  events,
  me,
  perms,
  read,
  today,
}: {
  channels: Channel[];
  tasks: Task[];
  events: ProjectEvent[];
  me: number;
  perms: string[];
  read: ReadState;
  /** Сегодня, YYYY-MM-DD. */
  today: string;
}): Notice[] {
  const ids = new Set(read.ids);
  const time = (at?: string) => Date.parse(at ?? "") || 0;

  const chat = channels
    .filter((c) => c.unread > 0)
    .sort((a, b) => time(b.lastAt) - time(a.lastAt))
    .map((c): Notice => ({
      id: `chat:${c.code}`,
      kind: "chat",
      tone: "info",
      title: c.name,
      text: c.last,
      at: c.lastAt,
      count: c.unread,
      unread: true,
      to: `/chats/${encodeURIComponent(c.code)}`,
    }));

  const due = tasks
    .filter((t) => t.due && t.due <= today && !DONE.includes(t.status))
    .map((t): Notice => {
      const id = `task:${t.id}:${t.due}:${t.due! < today ? "late" : "today"}`;
      return {
        id,
        kind: "task",
        tone: t.due! < today ? "bad" : "warn",
        title: t.title,
        project: t.project,
        at: t.due!,
        unread: !ids.has(id),
        to: t.project ? `/projects/${t.project}/tasks` : "/tasks/list",
      };
    });

  const feed = events
    .filter((e) => e.user !== me)
    .map((e): Notice => {
      const id = `event:${e.id}`;
      return {
        id,
        kind: "event",
        tone: eventTone(e),
        title: e.text,
        project: e.project,
        at: e.at,
        unread: time(e.at) > read.seenAt && !ids.has(id),
        to: eventHref(e, perms),
      };
    });

  // Непрочитанное выше прочитанного; внутри порядок: сообщения, задачи, события.
  const all = [...chat, ...due, ...feed];
  return [...all.filter((n) => n.unread), ...all.filter((n) => !n.unread)];
}

export const unreadCount = (list: Notice[]) =>
  list.reduce((sum, n) => sum + (n.unread ? (n.count ?? 1) : 0), 0);
