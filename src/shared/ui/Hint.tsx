import { useState, type ReactNode } from "react";
import { ChevronDown, Lightbulb } from "lucide-react";
import { cn } from "@/shared/lib/cn";

const key = (id: string) => `hint-closed:${id}`;

/** «Подсказка: что это за страница» — как _hint.html у бэкенда; свёрнутость запоминается. */
export function Hint({ id, what, todo }: { id: string; what: ReactNode; todo?: ReactNode }) {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(key(id)) !== "1";
    } catch {
      return true;
    }
  });
  const toggle = () => {
    const next = !open;
    setOpen(next);
    try {
      if (next) localStorage.removeItem(key(id));
      else localStorage.setItem(key(id), "1");
    } catch {
      // без localStorage просто не запоминаем
    }
  };
  return (
    <div className="rounded-card border border-info-line bg-info-soft text-[14px] text-ink shadow-card">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-left"
      >
        <Lightbulb size={17} className="flex-none text-info-ink" />
        <b className="min-w-0 flex-1 font-semibold">Подсказка: что это за страница</b>
        <span className="flex items-center gap-1 text-[13px] text-info-ink">
          {open ? "свернуть" : "показать"}
          <ChevronDown
            size={15}
            className={cn("transition-transform duration-200", open && "rotate-180")}
          />
        </span>
      </button>
      {open && (
        <div className="space-y-1 px-4 pb-3 leading-relaxed">
          <p>
            <b>Что это:</b> {what}
          </p>
          {todo && (
            <p>
              <b>Что делать:</b> {todo}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
