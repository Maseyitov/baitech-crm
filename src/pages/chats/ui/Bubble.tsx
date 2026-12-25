import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertCircle,
  CheckCheck,
  Clock3,
  Copy,
  MoreHorizontal,
  Pin,
  PinOff,
  Reply,
  RotateCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Message } from "@/entities/chat";
import { avatarColor } from "@/shared/lib/avatarColor";
import { cn } from "@/shared/lib/cn";
import { Avatar } from "@/shared/ui";
import { richText } from "../lib/linkify";
import { hhmm } from "../lib/time";

/** Сообщение, которое ещё летит на сервер или не ушло. */
export interface Pending {
  tempId: string;
  text: string;
  reply_to: number | null;
  at: string;
  failed: boolean;
}

interface MenuItem {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  danger?: boolean;
}

/** Контекстное меню сообщения (правый клик / долгое нажатие), как в Telegram. */
function Menu({
  x,
  y,
  items,
  onClose,
}: {
  x: number;
  y: number;
  items: MenuItem[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: x, top: y });
  useEffect(() => {
    const el = ref.current;
    if (el) {
      const r = el.getBoundingClientRect();
      setPos({
        left: Math.max(8, Math.min(x, innerWidth - r.width - 8)),
        top: Math.max(8, Math.min(y, innerHeight - r.height - 8)),
      });
      el.querySelector("button")?.focus({ preventScroll: true });
    }
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e.type === "pointerdown" && ref.current?.contains(e.target as Node)) return;
      onClose();
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    window.addEventListener("resize", onClose);
    document.addEventListener("scroll", onClose, true);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
      window.removeEventListener("resize", onClose);
      document.removeEventListener("scroll", onClose, true);
    };
  }, [x, y, onClose]);
  return (
    <div
      ref={ref}
      role="menu"
      style={pos}
      className="menu-in fixed z-50 min-w-48 rounded-xl border border-line bg-surface p-1 shadow-[0_2px_6px_rgb(14_46_91/0.08),0_18px_40px_-16px_rgb(14_46_91/0.35)]"
    >
      {items.map((it) => (
        <button
          key={it.label}
          type="button"
          role="menuitem"
          onClick={() => {
            it.onClick();
            onClose();
          }}
          className={cn(
            "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm outline-none hover:bg-surface2 focus-visible:bg-surface2",
            it.danger && "text-bad",
          )}
        >
          <span className={cn("text-muted", it.danger && "text-bad")}>{it.icon}</span>
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Bubble({
  msg,
  pending,
  mine,
  first,
  last,
  quoted,
  q,
  pinnable,
  flash,
  onReply,
  onPin,
  onQuote,
  onRetry,
  onDiscard,
}: {
  msg: Pick<Message, "text" | "at" | "name" | "author" | "pinned" | "position"> & { id?: number };
  pending?: Pending;
  mine: boolean;
  first: boolean;
  last: boolean;
  quoted?: Message;
  q: string;
  pinnable: boolean;
  flash: boolean;
  onReply?: () => void;
  onPin?: () => void;
  onQuote?: () => void;
  onRetry?: () => void;
  onDiscard?: () => void;
}) {
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [dx, setDx] = useState(0);
  const touch = useRef<{ x: number; y: number; t: number; timer?: number } | null>(null);
  const color = avatarColor(msg.author || msg.name);
  const sending = pending && !pending.failed;
  const failed = pending?.failed;

  const copy = () =>
    navigator.clipboard?.writeText(msg.text).then(
      () => toast.success("Текст скопирован"),
      () => toast.error("Не удалось скопировать"),
    );

  const items: MenuItem[] = pending
    ? [
        ...(failed && onRetry
          ? [{ label: "Отправить ещё раз", icon: <RotateCw size={16} />, onClick: onRetry }]
          : []),
        { label: "Копировать текст", icon: <Copy size={16} />, onClick: copy },
        ...(onDiscard
          ? [{ label: "Удалить", icon: <Trash2 size={16} />, onClick: onDiscard, danger: true }]
          : []),
      ]
    : [
        ...(onReply ? [{ label: "Ответить", icon: <Reply size={16} />, onClick: onReply }] : []),
        { label: "Копировать текст", icon: <Copy size={16} />, onClick: copy },
        ...(pinnable && onPin
          ? [
              {
                label: msg.pinned ? "Открепить" : "Закрепить",
                icon: msg.pinned ? <PinOff size={16} /> : <Pin size={16} />,
                onClick: onPin,
              },
            ]
          : []),
      ];

  const openMenu = (x: number, y: number) => setMenu({ x, y });

  return (
    <div
      id={msg.id ? `msg-${msg.id}` : undefined}
      className={cn(
        "group relative flex items-end gap-2",
        mine && "flex-row-reverse",
        first ? "mt-2" : "mt-0.5",
      )}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest("a")) return;
        e.preventDefault();
        openMenu(e.clientX, e.clientY);
      }}
      onDoubleClick={(e) => {
        if (!onReply || (e.target as HTMLElement).closest("a,button")) return;
        window.getSelection()?.removeAllRanges();
        onReply();
      }}
      // Телефон: долгое нажатие — меню, свайп влево — ответить.
      onTouchStart={(e) => {
        const t = e.touches[0]!;
        touch.current = {
          x: t.clientX,
          y: t.clientY,
          t: Date.now(),
          timer: window.setTimeout(() => {
            navigator.vibrate?.(15);
            openMenu(t.clientX, t.clientY);
            touch.current = null;
          }, 480),
        };
      }}
      onTouchMove={(e) => {
        const s = touch.current;
        if (!s) return;
        const t = e.touches[0]!;
        const mx = t.clientX - s.x;
        const my = t.clientY - s.y;
        if (Math.abs(mx) > 8 || Math.abs(my) > 8) window.clearTimeout(s.timer);
        if (onReply && mx < 0 && Math.abs(mx) > Math.abs(my)) setDx(Math.max(mx, -72));
      }}
      onTouchEnd={() => {
        const s = touch.current;
        if (s) window.clearTimeout(s.timer);
        if (dx <= -56 && onReply) {
          navigator.vibrate?.(10);
          onReply();
        }
        setDx(0);
        touch.current = null;
      }}
    >
      {dx < 0 && (
        <span
          className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-green/15 text-green"
          style={{ opacity: Math.min(1, -dx / 56) }}
          aria-hidden
        >
          <Reply size={16} />
        </span>
      )}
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
        style={dx ? { transform: `translateX(${dx}px)` } : undefined}
        className={cn(
          "relative max-w-[min(620px,78%)] min-w-0 border px-3 pt-1.5 pb-1 shadow-[0_1px_1px_rgb(14_46_91/0.05)] transition-[background-color,box-shadow,transform] duration-300 select-text max-sm:max-w-[82%]",
          mine ? "border-bubble-me-line bg-bubble-me" : "border-line bg-surface",
          "rounded-2xl",
          last && (mine ? "rounded-br-md" : "rounded-bl-md"),
          flash && "shadow-[0_0_0_3px_var(--bt-ring)]",
          sending && "opacity-80",
          failed && "border-bad-line",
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
          {richText(msg.text, q)}
        </span>
        <span className="float-right mt-1.5 ml-2.5 inline-flex translate-y-0.5 items-center gap-1 text-[11px] text-muted tabular-nums select-none">
          {msg.pinned && <Pin size={11} className="text-warn" aria-label="закреплено" />}
          {hhmm(msg.at)}
          {mine &&
            (failed ? (
              <AlertCircle size={14} className="text-bad" aria-label="не отправлено" />
            ) : sending ? (
              <Clock3 size={13} aria-label="отправляется" />
            ) : (
              <CheckCheck size={14} className="text-green" aria-label="отправлено" />
            ))}
        </span>
        {failed && (
          <div className="clear-both mt-1 flex flex-wrap gap-3 border-t border-bad-line/60 pt-1 text-[12.5px]">
            <span className="text-bad">Не отправлено</span>
            <button
              type="button"
              onClick={onRetry}
              className="cursor-pointer font-semibold text-green hover:underline"
            >
              Повторить
            </button>
            <button
              type="button"
              onClick={onDiscard}
              className="cursor-pointer text-muted hover:text-bad"
            >
              Удалить
            </button>
          </div>
        )}
      </div>
      {!pending && (
        <div
          className={cn(
            "flex flex-none items-center self-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:hidden",
            mine && "flex-row-reverse",
          )}
        >
          {onReply && (
            <button
              type="button"
              title="Ответить"
              aria-label="Ответить"
              onClick={onReply}
              className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
            >
              <Reply size={16} />
            </button>
          )}
          <button
            type="button"
            title="Ещё"
            aria-label="Действия с сообщением"
            aria-haspopup="menu"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              openMenu(r.left, r.bottom + 4);
            }}
            className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <MoreHorizontal size={16} />
          </button>
        </div>
      )}
      {menu && <Menu x={menu.x} y={menu.y} items={items} onClose={() => setMenu(null)} />}
    </div>
  );
}
