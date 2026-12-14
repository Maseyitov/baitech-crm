import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui";

/** Зелёная «+ Добавить» справа над содержимым вкладки: ведёт к форме и ставит курсор в неё. */
export function AddTop({ target, label = "Добавить" }: { target: string; label?: string }) {
  const go = () => {
    const el = document.getElementById(target);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.querySelector<HTMLElement>("input, textarea, select")?.focus({ preventScroll: true });
  };
  return (
    <div className="flex justify-end">
      <Button variant="primary" size="sm" onClick={go}>
        <Plus size={14} /> {label}
      </Button>
    </div>
  );
}

/** Простая таблица как на бэкенде: тёмная шапка, пустая — жирная надпись по центру. */
export function BkTable({
  head,
  empty,
  children,
  hasRows,
}: {
  head: string[];
  empty: string;
  hasRows: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-ctl border border-line">
      <table className="w-full text-[13px]">
        <thead className="bg-surface2 text-[11.5px] font-semibold text-muted">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-3 py-2 text-left">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cn(hasRows && "divide-y divide-line")}>
          {hasRows ? (
            children
          ) : (
            <tr>
              <td colSpan={head.length} className="px-3 py-3 text-center font-bold text-ink">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
