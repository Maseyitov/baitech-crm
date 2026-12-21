import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Lightbulb, Plus } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui";
export { BkTable, Td, Chips } from "@/shared/ui";
import { goTo } from "../model/bk";
import { useHeaderSlot } from "../model/context";

/**
 * Подзаголовок и кнопка вкладки в шапке объекта (как «Паспорт объекта · код …»
 * или «+ Договор» на бэкенде). Рисуется порталом в шапку карточки.
 */
export function HeaderExtra({ sub, action }: { sub?: ReactNode; action?: ReactNode }) {
  const slot = useHeaderSlot();
  if (!slot) return null;
  return createPortal(
    <>
      {action && <div className="order-2 flex-none">{action}</div>}
      {sub && <div className="order-3 basis-full text-[13px] text-muted">{sub}</div>}
    </>,
    slot,
  );
}

/** Зелёная «+ Добавить» справа над содержимым вкладки: ведёт к форме и ставит курсор в неё. */
export function AddTop({ target, label = "Добавить" }: { target: string; label?: string }) {
  return (
    <div className="flex justify-end">
      <Button variant="primary" onClick={() => goTo(target)}>
        <Plus size={16} /> {label}
      </Button>
    </div>
  );
}

/** «Подсказка: что это за страница» — синяя плашка бэкенда, сворачивается и помнит это. */
export function Hint({ id, what, todo }: { id: string; what: ReactNode; todo: ReactNode }) {
  const key = `bt-hint-${id}`;
  const [open, setOpen] = useState(() => localStorage.getItem(key) !== "0");
  const toggle = () => {
    localStorage.setItem(key, open ? "0" : "1");
    setOpen(!open);
  };
  return (
    <div className="rounded-[10px] border border-l-4 border-line border-l-accent-line bg-info-soft px-4 py-2.5 text-[14px]">
      <div className="flex min-h-8 items-center gap-2">
        <Lightbulb size={20} className="text-accent-line" />
        <b>Подсказка: что это за страница</b>
        <button type="button" onClick={toggle} className="ml-auto text-muted underline">
          {open ? "свернуть" : "развернуть"}
        </button>
      </div>
      {open && (
        <div className="mt-1.5 grid gap-1.5 leading-normal">
          <p>
            <b>Что это:</b> {what}
          </p>
          <p>
            <b>Что делать:</b> {todo}
          </p>
        </div>
      )}
    </div>
  );
}

/** Плитка «0 · подпись» (итоги сметы, «0% Разделов готово»). */
export function Tile({
  value,
  label,
  accent,
  tone,
}: {
  value: ReactNode;
  label: string;
  accent?: boolean;
  tone?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-card border border-line bg-surface p-3.5">
      <b
        className={cn(
          "font-head text-[26px] leading-[1.1] font-[650] tabular-nums",
          tone ?? (accent ? "text-ok" : "text-ink"),
        )}
      >
        {value}
      </b>
      <span className="text-[13px] text-muted">{label}</span>
    </div>
  );
}

/** Ряд плиток (у бэкенда .kpis). */
export function Kpis({ children }: { children: ReactNode }) {
  return (
    <div className="grid [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))] gap-2.5">
      {children}
    </div>
  );
}
