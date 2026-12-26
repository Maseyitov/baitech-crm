import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Popover } from "radix-ui";
import {
  AlarmClock,
  Bell,
  CircleCheckBig,
  History,
  MessageSquare,
  RotateCcw,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { useChannels } from "@/entities/chat";
import { useProjectOptions } from "@/entities/project";
import { hasPermission, useMe } from "@/entities/session";
import { eventQueries, taskQueries, type ProjectEvent, type Task } from "@/entities/site";
import { api, type Paginated } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { lookupLabel } from "@/shared/lib/lookup";
import { buildNotices, unreadCount, type Notice, type ReadState } from "./notices";

const DAY = 86_400_000;
const storeKey = (me: number) => `baitech-notices:${me}`;

function loadRead(me: number): ReadState {
  try {
    const raw = JSON.parse(localStorage.getItem(storeKey(me)) ?? "") as Partial<ReadState>;
    if (typeof raw.seenAt === "number" && Array.isArray(raw.ids))
      return { seenAt: raw.seenAt, ids: raw.ids.map(String) };
  } catch {
    // ещё ничего не сохраняли
  }
  // Первый раз: новыми считаем события за последние сутки, а не всю историю.
  return { seenAt: Date.now() - DAY, ids: [] };
}

function saveRead(me: number, read: ReadState) {
  try {
    localStorage.setItem(storeKey(me), JSON.stringify(read));
  } catch {
    // приватный режим — отметки держатся до перезагрузки
  }
}

/** Всё показанное прочитано: события — по времени, задачи — поимённо. */
const readUntilNow = (list: Notice[]): ReadState => ({
  seenAt: Date.now(),
  ids: list.filter((n) => n.kind === "task").map((n) => n.id),
});

const TONE = {
  bad: "bg-bad-soft text-bad",
  warn: "bg-warn-soft text-warn-ink",
  ok: "bg-ok-soft text-ok",
  info: "bg-info-soft text-info-ink",
};
const EVENT_ICON: Record<Notice["tone"], LucideIcon> = {
  bad: TriangleAlert,
  warn: RotateCcw,
  ok: CircleCheckBig,
  info: History,
};

type Filter = "all" | "chat" | "work";

function when(n: Notice) {
  if (!n.at) return "";
  const d = dayjs(n.at);
  if (n.kind === "task") return d.format("DD.MM.YYYY");
  return d.format(d.isSame(dayjs(), "day") ? "HH:mm" : "DD.MM.YYYY");
}

function Row({ n, project, onOpen }: { n: Notice; project?: string; onOpen: () => void }) {
  const Icon =
    n.kind === "chat" ? MessageSquare : n.kind === "task" ? AlarmClock : EVENT_ICON[n.tone];
  const sub = n.kind === "chat" ? n.text : project;
  return (
    <li className="border-t border-line first:border-0">
      <Link
        to={n.to}
        onClick={onOpen}
        className={cn(
          "flex items-start gap-3 px-4 py-3 text-[13.5px] leading-snug transition-colors outline-none hover:bg-surface2 focus-visible:bg-surface2",
          n.unread && "bg-green/6",
        )}
      >
        <span
          className={cn("grid size-9 flex-none place-items-center rounded-[11px]", TONE[n.tone])}
        >
          <Icon size={18} />
        </span>
        <span className="min-w-0 flex-1">
          {n.kind !== "event" && (
            <small className="block text-[11.5px] text-muted">
              {n.kind === "chat"
                ? "Новое сообщение"
                : n.tone === "bad"
                  ? "Задача просрочена"
                  : "Срок задачи сегодня"}
            </small>
          )}
          <span className={cn("line-clamp-2 break-words", n.unread && "font-semibold")}>
            {n.title}
          </span>
          {sub && <small className="block truncate text-[12px] text-muted">{sub}</small>}
        </span>
        <span className="flex flex-none flex-col items-end gap-1.5">
          <small className="text-[11.5px] text-muted tabular-nums">{when(n)}</small>
          {n.count ? (
            <b className="grid h-5 min-w-5 place-items-center rounded-full bg-green px-1.5 text-[11px] text-white">
              {n.count > 99 ? "99+" : n.count}
            </b>
          ) : (
            n.unread && <i className="size-2 rounded-full bg-green" />
          )}
        </span>
      </Link>
    </li>
  );
}

function Bellbox({ me, perms, pv }: { me: number; perms: string[]; pv: boolean }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [read, setRead] = useState(() => loadRead(me));
  const channels = useChannels(open);
  const options = useProjectOptions();

  const taskParams = { assignee: me, ordering: "due", page_size: 50 };
  const tasks = useQuery({
    queryKey: taskQueries.keys.list(taskParams),
    queryFn: () => api.get<Paginated<Task>>("/tasks/", { params: taskParams }).then((r) => r.data),
    enabled: pv,
    refetchInterval: 60_000,
  });
  const eventParams = { ordering: "-at", page_size: 20 };
  const events = useQuery({
    queryKey: eventQueries.keys.list(eventParams),
    queryFn: () =>
      api.get<Paginated<ProjectEvent>>("/events/", { params: eventParams }).then((r) => r.data),
    enabled: pv,
    refetchInterval: 30_000,
  });

  const list = buildNotices({
    channels: channels.data ?? [],
    tasks: tasks.data?.results ?? [],
    events: events.data?.results ?? [],
    me,
    perms,
    read,
    today: dayjs().format("YYYY-MM-DD"),
  });
  const total = unreadCount(list);
  const messages = unreadCount(list.filter((n) => n.kind === "chat"));
  const shown = list.filter((n) =>
    filter === "all" ? true : filter === "chat" ? n.kind === "chat" : n.kind !== "chat",
  );
  const loading = channels.isLoading || tasks.isLoading || events.isLoading;
  const failed = channels.isError || tasks.isError || events.isError;
  const canClear = list.some((n) => n.unread && n.kind !== "chat");

  const mark = (next: ReadState) => {
    setRead(next);
    saveRead(me, next);
  };
  const openOne = (n: Notice) => {
    setOpen(false);
    // Сообщения прочитает сам чат, когда откроется.
    if (n.kind !== "chat" && n.unread) mark({ ...read, ids: [...read.ids, n.id].slice(-300) });
  };
  const readAll = () => mark(readUntilNow(list));

  const chips: [Filter, string][] = [
    ["all", "Все"],
    ["chat", messages ? `Сообщения · ${messages}` : "Сообщения"],
    ["work", "По работе"],
  ];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={total ? `Уведомления · ${total}` : "Уведомления"}
        title="Уведомления"
        className="relative grid size-9 flex-none cursor-pointer place-items-center rounded-full border border-line text-muted transition-colors hover:text-ink data-[state=open]:border-green data-[state=open]:text-ink"
      >
        <Bell size={17} />
        {total > 0 && (
          <span className="absolute -top-1.5 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#d92d20] px-1 text-[10.5px] font-bold text-white tabular-nums">
            {total > 99 ? "99+" : total}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={10}
          aria-label="Уведомления"
          className="dp-pop z-50 flex max-h-[min(620px,calc(var(--radix-popover-content-available-height)-8px))] w-[min(410px,calc(100vw-20px))] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card outline-none"
        >
          <div className="flex items-center justify-between gap-3 px-4 pt-3.5 pb-2.5">
            <h2 className="text-[16px]">Уведомления</h2>
            {canClear && (
              <button
                type="button"
                onClick={readAll}
                className="cursor-pointer text-[13px] font-semibold text-green hover:underline"
              >
                Прочитать все
              </button>
            )}
          </div>
          <div className="flex gap-1.5 border-b border-line px-4 pb-3">
            {chips.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={cn(
                  "cursor-pointer rounded-full border border-line px-3 py-1 text-[12.5px] whitespace-nowrap text-muted transition-colors hover:text-ink",
                  filter === key &&
                    "border-chip-on bg-chip-on font-semibold text-chip-on-ink hover:text-chip-on-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {failed && (
              <p className="px-4 py-3 text-[13px] text-bad">
                Не удалось загрузить часть уведомлений
              </p>
            )}
            {shown.length > 0 ? (
              <ul>
                {shown.map((n) => (
                  <Row
                    key={n.id}
                    n={n}
                    project={n.project ? lookupLabel(options, n.project) : undefined}
                    onOpen={() => openOne(n)}
                  />
                ))}
              </ul>
            ) : (
              !failed && (
                <p className="px-4 py-10 text-center text-sm text-muted">
                  {loading
                    ? "Загрузка…"
                    : filter === "chat"
                      ? "Новых сообщений нет"
                      : "Уведомлений нет"}
                </p>
              )
            )}
          </div>
          <div className="flex border-t border-line text-[13px] font-semibold text-green">
            <Link
              to="/chats"
              onClick={() => setOpen(false)}
              className="flex-1 py-3 text-center hover:bg-surface2"
            >
              Все чаты
            </Link>
            {pv && (
              <Link
                to="/activity"
                onClick={() => setOpen(false)}
                className="flex-1 border-l border-line py-3 text-center hover:bg-surface2"
              >
                Лента активности
              </Link>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** Колокольчик в шапке: новые сообщения, сроки моих задач и события объектов. */
export function Notifications() {
  const { data: me } = useMe();
  if (!me) return null;
  return (
    <Bellbox
      key={me.id}
      me={me.id}
      perms={me.permissions}
      pv={hasPermission(me, "projects.view")}
    />
  );
}
