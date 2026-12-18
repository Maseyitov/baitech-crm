import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import dayjs from "dayjs";
import { ArrowLeft, Pin, Reply, Send, X } from "lucide-react";
import { toast } from "sonner";
import {
  canPin,
  useChannelMessages,
  useChannels,
  useMarkRead,
  useSendMessage,
  useTogglePin,
  type Message,
} from "@/entities/chat";
import { useMe } from "@/entities/session";
import { applyServerErrors, getErrorMessage } from "@/shared/api";
import { useDebounced } from "@/shared/lib/useDebounced";
import { cn } from "@/shared/lib/cn";
import { Button, Empty } from "@/shared/ui";

const MAX = 2000;

function highlight(text: string, q: string): ReactNode {
  if (!q) return text;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return parts.map((p, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-sm bg-mark px-0.5">
        {p}
      </mark>
    ) : (
      p
    ),
  );
}

function MessageItem({
  msg,
  mine,
  quoted,
  q,
  pinnable,
  onReply,
  onPin,
}: {
  msg: Message;
  mine: boolean;
  quoted?: Message;
  q: string;
  pinnable: boolean;
  onReply: () => void;
  onPin: () => void;
}) {
  return (
    <div
      className={cn(
        "max-w-[min(560px,88%)] rounded-xl border px-3 py-2",
        mine
          ? "self-end rounded-br-sm border-bubble-me-line bg-bubble-me"
          : "self-start rounded-bl-sm border-line bg-surface",
      )}
    >
      <div className="flex flex-wrap gap-2 text-[12.5px] text-muted">
        <b className="font-semibold">{msg.name}</b>
        <span>{dayjs(msg.at).format("DD.MM.YYYY HH:mm")}</span>
        {msg.pinned && (
          <span className="inline-flex items-center gap-1 text-warn">
            <Pin size={12} /> закреплено
          </span>
        )}
      </div>
      {quoted && (
        <div className="my-1 line-clamp-2 border-l-3 border-quote pl-2 text-[13px] text-muted">
          {quoted.name}: {quoted.text}
        </div>
      )}
      <div className="break-words whitespace-pre-wrap">{highlight(msg.text, q)}</div>
      <div className="mt-1 flex flex-wrap gap-2.5 text-[13px]">
        <button
          type="button"
          onClick={onReply}
          className="cursor-pointer text-navy hover:underline"
        >
          Ответить
        </button>
        {pinnable && (
          <button
            type="button"
            onClick={onPin}
            className="cursor-pointer text-navy hover:underline"
          >
            {msg.pinned ? "Открепить" : "Закрепить"}
          </button>
        )}
      </div>
    </div>
  );
}

export function Thread({ code }: { code: string }) {
  const { data: me } = useMe();
  const { data: channels } = useChannels();
  const location = useLocation();
  const channel = channels?.find((c) => c.code === code);
  const title = channel?.name ?? (location.state as { title?: string } | null)?.title ?? "Чат";

  const [search, setSearch] = useState("");
  const q = useDebounced(search.trim(), 400);
  const { data: messages, isPending, isError, error, refetch } = useChannelMessages(code, q);

  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const send = useSendMessage(code);
  const pin = useTogglePin(code);
  const markRead = useMarkRead();
  const pinnable = canPin(code);

  const listRef = useRef<HTMLDivElement>(null);
  const lastId = messages?.at(-1)?.id;

  // Отмечаем канал прочитанным при открытии и при новых сообщениях.
  const { mutate: markReadMutate } = markRead;
  useEffect(() => {
    if (lastId !== undefined && !q) markReadMutate(code);
  }, [code, lastId, q, markReadMutate]);

  // Прокрутка вниз, если пользователь и так был внизу.
  const stick = useRef(true);
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [lastId, code]);

  const byId = new Map(messages?.map((m) => [m.id, m]));
  const pinned = messages?.filter((m) => m.pinned).at(-1);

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
        },
        onError: (e) => toast.error(applyServerErrors(e, () => {}, []) ?? getErrorMessage(e)),
      },
    );
  };

  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex items-center gap-2 border-b border-line px-3 py-2">
        <Link
          to="/chats"
          className="grid size-9 place-items-center rounded-ctl hover:bg-surface2 md:hidden"
          aria-label="Назад к чатам"
        >
          <ArrowLeft size={18} />
        </Link>
        <h2 className="min-w-0 flex-1 truncate text-[15px] text-navy">{title}</h2>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск"
          aria-label="Поиск по сообщениям"
          className="min-h-9 w-36 rounded-ctl border border-field bg-field-bg px-2.5 text-sm outline-none focus:border-green focus:ring-3 focus:ring-green/15 sm:w-52"
        />
      </div>

      {pinned && !q && (
        <div className="truncate border-b border-warn-line bg-warn-soft px-3 py-1.5 text-[13px] text-warn-ink">
          <b>Закреплено:</b> {pinned.text}
        </div>
      )}

      <div
        ref={listRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="flex flex-1 flex-col gap-2.5 overflow-y-auto bg-surface2 p-3"
      >
        {isPending && <p className="text-sm text-muted">Загружаем сообщения…</p>}
        {isError && (
          <div className="text-sm text-bad">
            {getErrorMessage(error)}{" "}
            <button type="button" onClick={() => refetch()} className="cursor-pointer underline">
              Повторить
            </button>
          </div>
        )}
        {messages?.length === 0 &&
          (q ? (
            <Empty title="Ничего не нашлось">Поиск идёт по последним 200 сообщениям.</Empty>
          ) : (
            <Empty title="Сообщений пока нет">
              Напишите первое — его увидят все участники чата.
            </Empty>
          ))}
        {messages?.map((m) => (
          <MessageItem
            key={m.id}
            msg={m}
            mine={m.mine ?? m.author === me?.id}
            quoted={m.reply_to ? byId.get(m.reply_to) : undefined}
            q={q}
            pinnable={pinnable}
            onReply={() => setReplyTo(m)}
            onPin={() => pin.mutate(m.id, { onError: (e) => toast.error(getErrorMessage(e)) })}
          />
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="border-t border-line p-2.5"
      >
        {replyTo && (
          <div className="mb-2 flex items-start gap-2 rounded-ctl border-l-3 border-green bg-surface2 px-2.5 py-1.5 text-[13px]">
            <Reply size={15} className="mt-0.5 flex-none text-muted" />
            <span className="line-clamp-2 min-w-0 flex-1 text-muted">
              <b className="text-ink">{replyTo.name}:</b> {replyTo.text}
            </span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="cursor-pointer text-muted hover:text-ink"
              aria-label="Отменить ответ"
            >
              <X size={15} />
            </button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            maxLength={MAX}
            rows={2}
            placeholder="Сообщение. Enter — отправить, Shift+Enter — новая строка"
            aria-label="Сообщение"
            className="min-h-[60px] flex-1 resize-y rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none focus:border-green focus:ring-3 focus:ring-green/15"
          />
          <Button type="submit" variant="primary" disabled={!text.trim() || send.isPending}>
            <Send size={16} /> <span className="hidden sm:inline">Отправить</span>
          </Button>
        </div>
        {text.length > MAX - 200 && (
          <p className="mt-1 text-right text-xs text-muted">
            {text.length} / {MAX}
          </p>
        )}
      </form>
    </div>
  );
}
