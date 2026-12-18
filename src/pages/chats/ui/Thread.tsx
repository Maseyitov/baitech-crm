import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ArrowDown, ArrowLeft, Pin, Reply, Search, Send, X } from "lucide-react";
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
import { Bubble, type Pending } from "./Bubble";
import { ChannelIcon } from "./ChannelList";
import { EmojiButton } from "./EmojiButton";
import { dayLabel, grouped, sameDay } from "../lib/time";
import { draftKey, readDraft } from "../lib/draft";

const MAX = 2000;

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

  const [text, setText] = useState(() => readDraft(code));
  const [pending, setPending] = useState<Pending[]>([]);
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
    if (lastId !== undefined && !q && channels) markRead(code);
  }, [code, lastId, q, markRead, channels]);

  // «Новые сообщения»: запоминаем, сколько было непрочитанных в момент открытия чата.
  const [unreadAtOpen, setUnreadAtOpen] = useState<number | undefined>(() =>
    channels ? (channels.find((c) => c.code === code)?.unread ?? 0) : undefined,
  );
  if (unreadAtOpen === undefined && channels)
    setUnreadAtOpen(channels.find((c) => c.code === code)?.unread ?? 0);
  // undefined — ещё не решили; null — разделителя нет. Вычисляется один раз при первой загрузке.
  const [newFrom, setNewFrom] = useState<number | null | undefined>(undefined);
  if (newFrom === undefined && messages && !q && unreadAtOpen !== undefined) {
    const from =
      messages.length > unreadAtOpen ? messages[messages.length - unreadAtOpen] : undefined;
    setNewFrom(unreadAtOpen > 0 && from ? from.id : null);
  }
  const newFromId = newFrom ?? null;
  const setNewFromId = setNewFrom;
  const firstLoad = useRef(true);

  // Прокрутка вниз, если пользователь и так был внизу.
  const stick = useRef(true);
  const [atBottom, setAtBottom] = useState(true);
  const [missed, setMissed] = useState(0);
  const seen = useRef(lastId);
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el || lastId === undefined) return;
    if (firstLoad.current && !q) {
      firstLoad.current = false;
      const sep = document.getElementById("new-sep");
      if (sep) {
        el.scrollTop = sep.offsetTop - 8;
        stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        seen.current = lastId;
        return;
      }
    }
    if (stick.current) el.scrollTop = el.scrollHeight;
    else if (seen.current !== undefined && lastId > seen.current) setMissed((n) => n + 1);
    seen.current = lastId;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- реагируем только на новое последнее сообщение
  }, [lastId, code]);

  // Новое «своё» сообщение в очереди — сразу показываем его внизу.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el && pending.length && stick.current) el.scrollTop = el.scrollHeight;
  }, [pending]);

  // Черновик хранится отдельно для каждого чата.
  useEffect(() => {
    try {
      if (text.trim()) localStorage.setItem(draftKey(code), text);
      else localStorage.removeItem(draftKey(code));
    } catch {
      // приватный режим — без черновиков
    }
  }, [text, code]);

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

  const deliver = async (p: Pending) => {
    setPending((list) => list.map((x) => (x.tempId === p.tempId ? { ...x, failed: false } : x)));
    try {
      await send.mutateAsync({ text: p.text, reply_to: p.reply_to });
      setPending((list) => list.filter((x) => x.tempId !== p.tempId));
    } catch (e) {
      setPending((list) => list.map((x) => (x.tempId === p.tempId ? { ...x, failed: true } : x)));
      toast.error(applyServerErrors(e, () => {}, []) ?? getErrorMessage(e));
    }
  };

  // Как в мессенджерах: поле очищается сразу, сообщение висит с часиками, пока не дойдёт.
  const submit = () => {
    const value = text.trim();
    if (!value) return;
    const p: Pending = {
      tempId: `${Date.now()}-${Math.random()}`,
      text: value,
      reply_to: replyTo?.id ?? null,
      at: new Date().toISOString(),
      failed: false,
    };
    stick.current = true;
    setNewFromId(null);
    setPending((list) => [...list, p]);
    setText("");
    setReplyTo(null);
    inputRef.current?.focus();
    void deliver(p);
  };

  const insert = (piece: string) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const next = (text.slice(0, start) + piece + text.slice(end)).slice(0, MAX);
    setText(next);
    el?.focus();
    requestAnimationFrame(() => {
      el?.setSelectionRange(start + piece.length, start + piece.length);
    });
  };

  const reply = (m: Message) => {
    setReplyTo(m);
    inputRef.current?.focus();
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
                {m.id === newFromId && (
                  <div
                    id="new-sep"
                    className="my-2 flex items-center gap-3 text-xs font-semibold text-green"
                  >
                    <span className="h-px flex-1 bg-green/35" />
                    Новые сообщения
                    <span className="h-px flex-1 bg-green/35" />
                  </div>
                )}
                <Bubble
                  msg={m}
                  mine={isMine(m)}
                  first={first || m.id === newFromId}
                  last={last}
                  quoted={m.reply_to ? byId.get(m.reply_to) : undefined}
                  q={q}
                  pinnable={pinnable}
                  flash={flashId === m.id}
                  onReply={() => reply(m)}
                  onQuote={() => m.reply_to && jumpTo(m.reply_to)}
                  onPin={() =>
                    pin.mutate(m.id, { onError: (e) => toast.error(getErrorMessage(e)) })
                  }
                />
              </div>
            );
          })}
          {!q &&
            pending.map((p, i) => {
              const prevMine = i > 0 || (messages?.length ? isMine(messages.at(-1)!) : false);
              return (
                <Bubble
                  key={p.tempId}
                  msg={{
                    text: p.text,
                    at: p.at,
                    name: me?.full_name ?? "",
                    author: me?.id ?? 0,
                    pinned: false,
                    position: "",
                  }}
                  pending={p}
                  mine
                  first={!prevMine}
                  last={i === pending.length - 1}
                  quoted={p.reply_to ? byId.get(p.reply_to) : undefined}
                  q=""
                  pinnable={false}
                  flash={false}
                  onRetry={() => void deliver(p)}
                  onDiscard={() => setPending((list) => list.filter((x) => x.tempId !== p.tempId))}
                />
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
        <div className="flex items-end gap-1.5 sm:gap-2">
          <EmojiButton onPick={insert} />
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
              // ↑ в пустом поле — ответить на последнее сообщение (как Ctrl+↑ в Telegram).
              if (e.key === "ArrowUp" && !text && !replyTo && messages?.length) {
                e.preventDefault();
                reply(messages.at(-1)!);
              }
            }}
            maxLength={MAX}
            rows={1}
            placeholder="Сообщение…"
            aria-label="Сообщение"
            title="Enter — отправить, Shift+Enter — новая строка, ↑ — ответить на последнее"
            className="thin-scroll max-h-40 min-h-11 min-w-0 flex-1 resize-none overflow-y-hidden rounded-[22px] border border-field bg-field-bg px-4 py-[10px] text-[15px] leading-[1.45] outline-none focus:border-green"
          />
          <button
            type="submit"
            disabled={!text.trim()}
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
