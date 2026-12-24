import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from "react";
import { Popover } from "radix-ui";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/shared/lib/cn";

const MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];
const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (v: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};
const timeOf = (v: string) => /T(\d{2}):(\d{2})/.exec(v)?.slice(1, 3).join(":") ?? "";
const show = (v: string, withTime: boolean) => {
  const d = parse(v);
  if (!d) return "";
  const t = timeOf(v);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}${withTime && t ? ` ${t}` : ""}`;
};

/** Ставит значение в поле так, чтобы React и react-hook-form увидели изменение. */
const setNative = (el: HTMLInputElement, v: string) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
};

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  type: "date" | "datetime-local";
};

const fieldClass =
  "flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-left text-[15px] outline-none transition-colors hover:border-muted/60 focus-visible:border-green disabled:cursor-not-allowed disabled:bg-surface2 aria-invalid:border-bad data-[state=open]:border-green";

/**
 * Поле даты со своим календарём в стиле сайта вместо системного.
 * Внутри — обычный input (его видит форма), снаружи — кнопка и выпадающий календарь.
 */
export const DateInput = forwardRef<HTMLInputElement, Props>(function DateInput(
  { type, className, value, defaultValue, disabled, min, max, placeholder, ...rest },
  ref,
) {
  const withTime = type === "datetime-local";
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current!, []);
  const controlled = value !== undefined;
  const [own, setOwn] = useState(String(defaultValue ?? ""));
  const current = controlled ? String(value ?? "") : own;
  const [open, setOpen] = useState(false);
  const picked = parse(current);
  const [view, setView] = useState(() => picked ?? new Date());
  const [focusDay, setFocusDay] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  // react-hook-form ставит значение прямо в input (reset, setValue) — подхватываем его.
  useEffect(() => {
    const el = inner.current;
    if (!el || controlled) return;
    const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!;
    Object.defineProperty(el, "value", {
      configurable: true,
      get: () => proto.get!.call(el),
      set: (v: string) => {
        proto.set!.call(el, v);
        setOwn(v ?? "");
      },
    });
    setOwn(proto.get!.call(el));
    return () => {
      delete (el as unknown as Record<string, unknown>).value;
    };
  }, [controlled]);

  const commit = useCallback(
    (v: string) => {
      const el = inner.current;
      if (!el) return;
      setNative(el, v);
      if (!controlled) setOwn(v);
    },
    [controlled],
  );

  const pick = (d: Date) => {
    const t = timeOf(current) || "09:00";
    commit(withTime ? `${iso(d)}T${t}` : iso(d));
    if (!withTime) setOpen(false);
  };

  const setTime = (t: string) => commit(`${iso(picked ?? new Date())}T${t}`);

  const outOfRange = (d: Date) =>
    (!!min && iso(d) < String(min).slice(0, 10)) || (!!max && iso(d) > String(max).slice(0, 10));

  // Сетка месяца: 6 недель с понедельника.
  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - ((first.getDay() + 6) % 7));
  const days = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
  const today = iso(new Date());
  const shift = (months: number) =>
    setView((v) => new Date(v.getFullYear(), v.getMonth() + months, 1));

  useEffect(() => {
    if (!open || !focusDay) return;
    grid.current
      ?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)
      ?.focus({ preventScroll: true });
  }, [open, focusDay, view]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const day = (e.target as HTMLElement).dataset.day;
    if (!day || !(e.key in steps)) return;
    e.preventDefault();
    const d = parse(day)!;
    d.setDate(d.getDate() + steps[e.key]);
    if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear())
      setView(new Date(d.getFullYear(), d.getMonth(), 1));
    setFocusDay(iso(d));
  };

  const [hh, mm] = (timeOf(current) || "09:00").split(":");
  const text = show(current, withTime);

  return (
    <Popover.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          const base = picked ?? new Date();
          setView(new Date(base.getFullYear(), base.getMonth(), 1));
          setFocusDay(iso(base));
        }
      }}
    >
      <Popover.Trigger asChild disabled={disabled}>
        <button
          type="button"
          className={cn(fieldClass, className)}
          aria-label={rest["aria-label"]}
          aria-invalid={rest["aria-invalid"]}
          aria-haspopup="dialog"
        >
          <span className={cn("min-w-0 flex-1 truncate tabular-nums", !text && "text-muted/70")}>
            {text || placeholder || (withTime ? "дд.мм.гггг --:--" : "дд.мм.гггг")}
          </span>
          <CalendarDays size={16} className="flex-none text-muted" />
        </button>
      </Popover.Trigger>
      <input
        {...rest}
        ref={inner}
        type="text"
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        disabled={disabled}
        {...(controlled
          ? { value: current, onChange: rest.onChange ?? (() => {}) }
          : { defaultValue })}
      />
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className="dp-pop z-50 w-[296px] rounded-card border border-line bg-surface p-3 text-ink shadow-[0_16px_40px_-12px_rgb(14_46_91/0.35)]"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            requestAnimationFrame(() =>
              grid.current
                ?.querySelector<HTMLButtonElement>('[tabindex="0"]')
                ?.focus({ preventScroll: true }),
            );
          }}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Предыдущий месяц"
              className="grid size-8 place-items-center rounded-ctl text-muted transition hover:bg-surface2 hover:text-ink"
              onClick={() => shift(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <div className="font-head text-[15px] font-bold" aria-live="polite">
              {MONTHS[view.getMonth()]} {view.getFullYear()}
            </div>
            <button
              type="button"
              aria-label="Следующий месяц"
              className="grid size-8 place-items-center rounded-ctl text-muted transition hover:bg-surface2 hover:text-ink"
              onClick={() => shift(1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center text-[12px] font-semibold text-muted">
            {DAYS.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div
            ref={grid}
            role="grid"
            className="grid grid-cols-7 gap-0.5"
            onKeyDown={onKey}
            key={`${view.getFullYear()}-${view.getMonth()}`}
          >
            {days.map((d) => {
              const k = iso(d);
              const inMonth = d.getMonth() === view.getMonth();
              const sel = picked && k === iso(picked);
              const off = outOfRange(d);
              return (
                <button
                  key={k}
                  type="button"
                  data-day={k}
                  disabled={off}
                  tabIndex={k === (focusDay ?? (picked ? iso(picked) : today)) ? 0 : -1}
                  aria-pressed={!!sel}
                  aria-label={`${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()} ${d.getFullYear()}`}
                  onClick={() => pick(d)}
                  className={cn(
                    "dp-day h-9 rounded-ctl text-[14px] tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-green/60 disabled:cursor-not-allowed disabled:opacity-30",
                    inMonth ? "text-ink" : "text-muted/60",
                    !sel && "hover:bg-surface2",
                    k === today && !sel && "font-bold text-green ring-1 ring-green/50 ring-inset",
                    sel && "bg-green font-bold text-white shadow-pri hover:bg-green",
                  )}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
          {withTime && (
            <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[14px]">
              <span className="text-muted">Время</span>
              <select
                aria-label="Часы"
                className="min-h-9 flex-1 rounded-ctl border border-field bg-field-bg px-2"
                value={hh}
                onChange={(e) => setTime(`${e.target.value}:${mm}`)}
              >
                {Array.from({ length: 24 }, (_, i) => pad(i)).map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
              <span>:</span>
              <select
                aria-label="Минуты"
                className="min-h-9 flex-1 rounded-ctl border border-field bg-field-bg px-2"
                value={mm}
                onChange={(e) => setTime(`${hh}:${e.target.value}`)}
              >
                {Array.from({ length: 12 }, (_, i) => pad(i * 5))
                  .concat(mm && Number(mm) % 5 ? [mm] : [])
                  .map((m) => (
                    <option key={m}>{m}</option>
                  ))}
              </select>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[13.5px]">
            <button
              type="button"
              className="rounded-ctl px-2 py-1 font-semibold text-green transition hover:bg-surface2"
              onClick={() => {
                const d = new Date();
                setView(new Date(d.getFullYear(), d.getMonth(), 1));
                pick(d);
              }}
            >
              Сегодня
            </button>
            {current && !rest.required && (
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-ctl px-2 py-1 text-muted transition hover:bg-surface2 hover:text-ink"
                onClick={() => {
                  commit("");
                  setOpen(false);
                }}
              >
                <X size={14} /> Очистить
              </button>
            )}
            {withTime && (
              <button
                type="button"
                className="rounded-ctl bg-green px-3 py-1 font-semibold text-white"
                onClick={() => setOpen(false)}
              >
                Готово
              </button>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
});
