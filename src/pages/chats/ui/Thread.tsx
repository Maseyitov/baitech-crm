import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import {
  ArrowDown,
  ArrowLeft,
  CheckCheck,
  Pin,
  PinOff,
  Reply,
  Search,
  Send,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  canPin,
  useChannelMessages,
  useChannels,
  useMarkRead,
  useSendMessage,
  useTogglePin,
  type Channel,
  type Message,
} from "@/entities/chat";
import { useMe } from "@/entities/session";
import { applyServerErrors, getErrorMessage } from "@/shared/api";
import { useDebounced } from "@/shared/lib/useDebounced";
import { cn } from "@/shared/lib/cn";
import { Avatar } from "@/shared/ui";
import { avatarColor } from "@/shared/lib/avatarColor";
import { ChannelIcon } from "./ChannelList";
import { dayLabel, grouped, hhmm, sameDay } from "../lib/time";

const MAX = 2000;

function highlight(text: string, q: string): ReactNode {
  if (!q) return text;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return parts.map((p, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-sm bg-mark px-0.5 text-inherit">
        {p}
      </mark>
    ) : (
      p
    ),
  );
}

const SUBTITLE: Record<Channel["section"], string> = {
  g: "Общий чат компании",
  o: "Чат объекта",
  d: "Личная переписка",
};

function DaySep({ at }: { at: string }) {
  return (
    <div className="sticky top-1 z-[1] my-2 self-center rounded-full border border-line bg-surface/90 px-3 py-0.5 text-xs text-muted shadow-sm backdrop-blur">
      {dayLabel(at)}
    </div>
  );
}

function ActionBtn({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
    >
      {children}
    </button>
  );
}

function Bubble({
  msg,
  mine,
  first,
  last,
  quoted,
  q,
  pinnable,
  onReply,
  onPin,
  onQuote,
  flash,
}: {
  msg: Message;
  mine: boolean;
  first: boolean;
  last: boolean;
  quoted?: Message;
  q: string;
  pinnable: boolean;
  onReply: () => void;
  onPin: () => void;
  onQuote: () => void;
  flash: boolean;
}) {
  const color = avatarColor(msg.author || msg.name);
  return (
    <div
      id={`msg-${msg.id}`}
      className={cn(
        "group flex items-end gap-2",
        mine && "flex-row-reverse",
        first ? "mt-2" : "mt-0.5",
      )}
    >
      {!mine && (
        <span className="w-8 flex-none max-sm:w-7">
          {last && (
            <Avatar
              name={msg.name}
              seed={msg.author || msg.name}
              className="max-sm:size-7 max-sm:text-[11px]"
            />
          )}
        </span>
      )}
      <div
        className={cn(
          "relative max-w-[min(620px,78%)] min-w-0 border px-3 pt-1.5 pb-1 shadow-[0_1px_1px_rgb(14_46_91/0.05)] transition-[background-color,box-shadow] duration-500 max-sm:max-w-[82%]",
          mine ? "border-bubble-me-line bg-bubble-me" : "border-line bg-surface",
          mine
            ? cn("rounded-2xl", last && "rounded-br-md")
            : cn("rounded-2xl", last && "rounded-bl-md"),
          flash && "shadow-[0_0_0_3px_var(--bt-ring)]",
        )}
      >
        {first && !mine && (
          <div className="mb-0.5 flex flex-wrap items-baseline gap-x-1.5 text-[13px] leading-tight">
            <b className="font-semibold" style={{ color }}>
              {msg.name}
            </b>
            {msg.position && (
              <span className="rounded-full bg-info-soft px-1.5 text-[11px] font-semibold text-info-ink">
                {msg.position}
              </span>
            )}
          </div>
        )}
        {quoted && (
          <button
            type="button"
            onClick={onQuote}
            className="my-1 block w-full cursor-pointer rounded-md border-l-3 border-green bg-green/8 px-2 py-1 text-left text-[12.5px] hover:bg-green/12"
          >
            <b className="block truncate font-semibold text-green">{quoted.name}</b>
            <span className="line-clamp-1 text-muted">{quoted.text}</span>
          </button>
        )}
        <span className="[overflow-wrap:anywhere] whitespace-pre-wrap">
          {highlight(msg.text, q)}
        </span>
        <span className="float-right mt-1.5 ml-2.5 inline-flex translate-y-0.5 items-center gap-1 text-[11px] text-muted tabular-nums select-none">
          {msg.pinned && <Pin size={11} className="text-warn" aria-label="закреплено" />}
          {hhmm(msg.at)}
          {mine && <CheckCheck size={14} className="text-green" aria-hidden />}
        </span>
      </div>
      <div
        className={cn(
          "flex flex-none items-center self-center rounded-full opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-70",
          mine && "flex-row-reverse",
        )}
      >
        <ActionBtn label="Ответить" onClick={onReply}>
          <Reply size={16} />
        </ActionBtn>
        {pinnable && (
          <ActionBtn label={msg.pinned ? "Открепить" : "Закрепить"} onClick={onPin}>
            {msg.pinned ? <PinOff size={15} /> : <Pin size={15} />}
          </ActionBtn>
        )}
      </div>
    </div>
  );
}

export function Thread({ code, embedded = false }: { code: string; embedded?: boolean }) {
  const { data: me } = useMe();
  const { data: channels } = useChannels();
  const location = useLocation();
  const channel: Channel = channels?.find((c) => c.code === code) ?? {
    code,
    name: (location.state as { title?: string } | null)?.title ?? "Чат",
    section: code.startsWith("obj:") ? "o" : code.startsWith("dm:") ? "d" : "g",
    unread: 0,
  };

  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const q = useDebounced(searchOpen ? search.trim() : "", 400);
  const { data: messages, isPending, isError, error, refetch } = useChannelMessages(code, q);

  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [flashId, setFlashId] = useState<number | null>(null);
  const send = useSendMessage(code);
  const pin = useTogglePin(code);
  const { mutate: markRead } = useMarkRead();
  const pinnable = canPin(code);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastId = messages?.at(-1)?.id;

  useEffect(() => {
    if (lastId !== undefined && !q) markRead(code);
  }, [code, lastId, q, markRead]);

  // Прокрутка вниз, если пользователь и так был внизу.
  const stick = useRef(true);
  const [atBottom, setAtBottom] = useState(true);
  const [missed, setMissed] = useState(0);
  const seen = useRef(lastId);
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    if (stick.current) el.scrollTop = el.scrollHeight;
    else if (lastId !== undefined && seen.current !== undefined && lastId > seen.current)
      setMissed((n) => n + 1);
    seen.current = lastId;
  }, [lastId, code]);

  const toBottom = () => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    stick.current = true;
    setMissed(0);
  };

  // Поле ввода растёт вместе с текстом (до 160px).
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
    // Скролл только когда текст не влез в 160px — иначе Windows рисует пустую полосу со стрелками.
    el.style.overflowY = el.scrollHeight > 162 ? "auto" : "hidden";
  }, [text]);

  const byId = new Map(messages?.map((m) => [m.id, m]));
  const pinned = messages?.filter((m) => m.pinned).at(-1);

  const jumpTo = (id: number) => {
    const el = document.getElementById(`msg-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setFlashId(id);
    window.setTimeout(() => setFlashId((v) => (v === id ? null : v)), 1400);
  };

  const submit = () => {
    const value = text.trim();
    if (!value || send.isPending) return;
    stick.current = true;
    send.mutate(
      { text: value, reply_to: replyTo?.id ?? null },
      {
        onSuccess: () => {
          setText("");
          setReplyTo(null);
          inputRef.current?.focus();
        },
        onError: (e) => toast.error(applyServerErrors(e, () => {}, []) ?? getErrorMessage(e)),
      },
    );
  };

  const isMine = (m: Message) => m.mine ?? m.author === me?.id;

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      {/* Шапка */}
      <div className="flex items-center gap-3 border-b border-line bg-surface px-3 py-2.5 sm:px-4">
        {!embedded && (
          <Link
            to="/chats"
            className="-ml-1 grid size-9 flex-none place-items-center rounded-full text-muted hover:bg-surface2 md:hidden"
            aria-label="Назад к чатам"
          >
            <ArrowLeft size={20} />
          </Link>
        )}
        <ChannelIcon channel={channel} size={40} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-head text-[15px] leading-tight font-bold">{channel.name}</h2>
          <p className="truncate text-[12.5px] text-muted">{SUBTITLE[channel.section]}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSearchOpen((v) => !v);
            setSearch("");
          }}
          aria-pressed={searchOpen}
          aria-label="Поиск по сообщениям"
          title="Поиск по сообщениям"
          className={cn(
            "grid size-9 flex-none cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface2 hover:text-ink",
            searchOpen && "bg-surface2 text-green",
          )}
        >
          <Search size={18} />
        </button>
      </div>

      {searchOpen && (
        <div className="flex items-center gap-2 border-b border-line bg-surface px-3 py-2 sm:px-4">
          <input
            type="search"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
            placeholder="Найти в переписке"
            aria-label="Найти в переписке"
            className="min-h-9 min-w-0 flex-1 rounded-ctl border border-field bg-field-bg px-3 text-sm outline-none focus:border-green"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="cursor-pointer text-sm font-medium text-muted hover:text-ink"
          >
            Закрыть
          </button>
        </div>
      )}

      {pinned && !q && (
        <button
          type="button"
          onClick={() => jumpTo(pinned.id)}
          className="flex w-full cursor-pointer items-center gap-2.5 border-b border-warn-line bg-warn-soft px-3 py-1.5 text-left text-[13px] text-warn-ink hover:brightness-[0.98] sm:px-4"
        >
          <Pin size={14} className="flex-none" />
          <span className="min-w-0 flex-1 truncate">
            <b>Закреплено:</b> {pinned.text}
          </span>
        </button>
      )}

      {/* Сообщения */}
      <div className="relative min-h-0 flex-1">
        <div
          ref={listRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
            stick.current = bottom;
            setAtBottom(bottom);
            if (bottom) setMissed(0);
          }}
          className="chat-bg thin-scroll flex h-full flex-col overflow-y-auto overscroll-contain px-2.5 py-3 sm:px-4"
        >
          {isPending &&
            [60, 40, 70, 45].map((w, i) => (
              <div
                key={i}
                className={cn(
                  "mt-2 h-11 animate-pulse rounded-2xl bg-surface",
                  i % 2 && "self-end",
                )}
                style={{ width: `${w}%` }}
              />
            ))}
          {isError && (
            <div className="m-auto rounded-card border border-bad-line bg-bad-soft px-4 py-3 text-center text-sm text-bad">
              {getErrorMessage(error)}
              <button
                type="button"
                onClick={() => refetch()}
                className="ml-2 cursor-pointer font-semibold underline"
              >
                Повторить
              </button>
            </div>
          )}
          {messages?.length === 0 && (
            <div className="m-auto grid max-w-72 place-items-center gap-2 rounded-card bg-surface/80 px-5 py-6 text-center text-sm text-muted backdrop-blur">
              <span className="grid size-12 place-items-center rounded-full bg-ok-soft text-green">
                {q ? <Search size={22} /> : <Send size={20} />}
              </span>
              {q ? (
                <>
                  <b className="text-ink">Ничего не нашлось</b>Поиск идёт по последним 200
                  сообщениям.
                </>
              ) : (
                <>
                  <b className="text-ink">Сообщений пока нет</b>Напишите первым — его увидят все
                  участники чата.
                </>
              )}
            </div>
          )}
          {messages?.map((m, i) => {
            const prev = messages[i - 1];
            const next = messages[i + 1];
            const newDay = !prev || !sameDay(prev.at, m.at);
            const first = newDay || !grouped(prev, m);
            const last = !next || !sameDay(m.at, next.at) || !grouped(m, next);
            return (
              <div key={m.id} className="contents">
                {newDay && <DaySep at={m.at} />}
                <Bubble
                  msg={m}
                  mine={isMine(m)}
                  first={first}
                  last={last}
                  quoted={m.reply_to ? byId.get(m.reply_to) : undefined}
                  q={q}
                  pinnable={pinnable}
                  flash={flashId === m.id}
                  onReply={() => {
                    setReplyTo(m);
                    inputRef.current?.focus();
                  }}
                  onQuote={() => m.reply_to && jumpTo(m.reply_to)}
                  onPin={() =>
                    pin.mutate(m.id, { onError: (e) => toast.error(getErrorMessage(e)) })
                  }
                />
              </div>
            );
          })}
        </div>
        {!atBottom && (
          <button
            type="button"
            onClick={toBottom}
            aria-label="Вниз к новым сообщениям"
            className="absolute right-4 bottom-3 grid size-10 cursor-pointer place-items-center rounded-full border border-line bg-surface text-muted shadow-card transition hover:text-ink"
          >
            <ArrowDown size={18} />
            {missed > 0 && (
              <span className="absolute -top-1.5 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-green px-1 text-[11px] font-bold text-white">
                {missed}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Ввод */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="border-t border-line bg-surface px-2.5 py-2.5 sm:px-3"
      >
        {replyTo && (
          <div className="mb-2 flex items-center gap-2.5 rounded-lg border-l-3 border-green bg-surface2 px-3 py-1.5 text-[13px]">
            <Reply size={15} className="flex-none text-green" />
            <span className="min-w-0 flex-1">
              <b className="block truncate text-green">Ответ: {replyTo.name}</b>
              <span className="line-clamp-1 text-muted">{replyTo.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="grid size-8 flex-none cursor-pointer place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"
              aria-label="Отменить ответ"
            >
              <X size={16} />
            </button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
              if (e.key === "Escape" && replyTo) setReplyTo(null);
            }}
            maxLength={MAX}
            rows={1}
            placeholder="Сообщение…"
            aria-label="Сообщение"
            title="Enter — отправить, Shift+Enter — новая строка"
            className="thin-scroll max-h-40 min-h-11 min-w-0 flex-1 resize-none overflow-y-hidden rounded-[22px] border border-field bg-field-bg px-4 py-[10px] text-[15px] leading-[1.45] outline-none focus:border-green"
          />
          <button
            type="submit"
            disabled={!text.trim() || send.isPending}
            aria-label="Отправить"
            title="Отправить (Enter)"
            className="grid size-11 flex-none cursor-pointer place-items-center rounded-full bg-linear-to-b from-[#07a65a] to-[#038d4b] text-white shadow-pri transition hover:from-[#059650] hover:to-[#027a41] active:scale-95 disabled:cursor-default disabled:opacity-45 disabled:shadow-none"
          >
            <Send size={18} className="-translate-x-px translate-y-px" />
          </button>
        </div>
        {text.length > MAX - 200 && (
          <p
            className={cn(
              "mt-1 text-right text-xs",
              text.length >= MAX ? "text-bad" : "text-muted",
            )}
          >
            {text.length} / {MAX}
          </p>
        )}
      </form>
    </div>
  );
}
