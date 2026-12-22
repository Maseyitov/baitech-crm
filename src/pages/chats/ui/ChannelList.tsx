import { useState } from "react";
import { Link } from "react-router";
import { Building2, MessagesSquare, Plus, Search, UsersRound } from "lucide-react";
import { useChannels, type Channel } from "@/entities/chat";
import { getErrorMessage } from "@/shared/api";
import { Avatar } from "@/shared/ui";
import { readDraft } from "../lib/draft";
import { cn } from "@/shared/lib/cn";
import { PeopleDialog } from "./PeopleDialog";
import { chatHref } from "../lib/href";
import { shortWhen } from "../lib/time";

type Filter = "all" | "o" | "d" | "new";

const SUBTITLE: Record<Channel["section"], string> = {
  g: "Общий чат компании",
  o: "Чат объекта",
  d: "Личная переписка",
};

/** Иконка канала: у личных — цветной аватар, у объектов — здание, у общих — люди. */
export function ChannelIcon({ channel, size = 44 }: { channel: Channel; size?: number }) {
  if (channel.section === "d")
    return (
      <Avatar
        name={channel.name}
        seed={channel.name}
        className={size >= 44 ? "size-11 text-[14px]" : "size-10 text-[13px]"}
      />
    );
  const object = channel.section === "o";
  const Icon = object ? Building2 : UsersRound;
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className={cn(
        "grid flex-none place-items-center rounded-full",
        object ? "bg-ok-soft text-green" : "bg-accent-soft text-navy",
      )}
    >
      <Icon size={size * 0.45} strokeWidth={1.9} />
    </span>
  );
}

function Item({ c, active }: { c: Channel; active: boolean }) {
  const when = shortWhen(c.lastAt);
  const draft = active ? "" : readDraft(c.code).trim();
  return (
    <Link
      to={chatHref(c.code)}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
        active ? "bg-accent-soft shadow-[inset_3px_0_0_var(--color-green)]" : "hover:bg-surface2",
      )}
    >
      <ChannelIcon channel={c} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <b className={cn("min-w-0 flex-1 truncate font-semibold", active && "text-navy")}>
            {c.name}
          </b>
          {when && <span className="flex-none text-xs text-muted">{when}</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-2">
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-[13px]",
              c.unread ? "font-medium text-ink" : "text-muted",
            )}
          >
            {draft ? (
              <>
                <span className="text-bad">Черновик: </span>
                {draft}
              </>
            ) : (
              (c.last ?? SUBTITLE[c.section])
            )}
          </span>
          {c.unread > 0 && (
            <span className="grid h-5 min-w-5 flex-none place-items-center rounded-full bg-green px-1.5 text-[11.5px] font-bold text-white tabular-nums">
              {c.unread > 99 ? "99+" : c.unread}
            </span>
          )}
        </span>
      </span>
    </Link>
  );
}

export function ChannelList({ activeCode }: { activeCode?: string }) {
  const { data, isPending, isError, error, refetch } = useChannels(true);
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const unreadChats = data?.filter((c) => c.unread > 0).length ?? 0;
  const needle = q.trim().toLowerCase();
  const items = (data ?? [])
    .filter((c) =>
      filter === "all" ? true : filter === "new" ? c.unread > 0 : c.section === filter,
    )
    .filter((c) => !needle || c.name.toLowerCase().includes(needle))
    // Как в мессенджерах: чат с самым свежим сообщением — сверху; без сообщений — в конце.
    .sort((a, b) => (Date.parse(b.lastAt ?? "") || 0) - (Date.parse(a.lastAt ?? "") || 0));

  const chips: { key: Filter; label: string }[] = [
    { key: "all", label: "Все" },
    { key: "o", label: "Объекты" },
    { key: "d", label: "Личные" },
    { key: "new", label: unreadChats ? `Новые · ${unreadChats}` : "Новые" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-2.5 px-3 pt-3 pb-2">
        <div className="flex gap-2">
          <label className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-ctl border border-field bg-field-bg px-2.5 text-muted focus-within:border-green focus-within:shadow-[0_0_0_4px_var(--bt-ring)]">
            <Search size={16} className="flex-none" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Найти чат"
              aria-label="Найти чат"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted focus:shadow-none"
            />
          </label>
          <button
            type="button"
            onClick={() => setPeopleOpen(true)}
            title="Написать сотруднику"
            aria-label="Написать сотруднику"
            className="grid size-10 flex-none cursor-pointer place-items-center rounded-ctl bg-linear-to-b from-[#07a65a] to-[#038d4b] text-white shadow-pri transition hover:from-[#059650] hover:to-[#027a41] active:translate-y-px"
          >
            <Plus size={19} />
          </button>
        </div>
        <div className="tabs-scroll flex gap-1.5 overflow-x-auto" role="tablist">
          {chips.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "min-h-8 flex-none cursor-pointer rounded-full border px-3 text-[13px] whitespace-nowrap transition-colors",
                filter === f.key
                  ? "border-chip-on bg-chip-on font-semibold text-chip-on-ink"
                  : "border-line bg-surface text-ink hover:bg-surface2",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-2">
        {isPending &&
          Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex animate-pulse items-center gap-3 px-3 py-2.5">
              <span className="size-11 rounded-full bg-surface2" />
              <span className="flex-1 space-y-2">
                <span className="block h-3 w-2/3 rounded bg-surface2" />
                <span className="block h-2.5 w-1/2 rounded bg-surface2" />
              </span>
            </div>
          ))}
        {isError && (
          <div className="px-3 py-4 text-sm text-bad">
            {getErrorMessage(error)}{" "}
            <button type="button" onClick={() => refetch()} className="cursor-pointer underline">
              Повторить
            </button>
          </div>
        )}
        {data && items.length === 0 && (
          <div className="grid place-items-center gap-2 px-4 py-10 text-center text-sm text-muted">
            <MessagesSquare size={28} className="text-field" />
            {needle || filter !== "all" ? "Ничего не нашлось." : "Чатов пока нет."}
            {filter === "d" || (!needle && filter === "all") ? (
              <button
                type="button"
                onClick={() => setPeopleOpen(true)}
                className="cursor-pointer font-semibold text-green hover:underline"
              >
                Написать сотруднику
              </button>
            ) : null}
          </div>
        )}
        {items.map((c) => (
          <Item key={c.code} c={c} active={c.code === activeCode} />
        ))}
      </div>
      <PeopleDialog open={peopleOpen} onOpenChange={setPeopleOpen} />
    </div>
  );
}
