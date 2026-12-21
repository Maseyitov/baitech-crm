import { useRef, type ReactNode } from "react";
import { useCellLabels } from "@/shared/lib/useCellLabels";
import { cn } from "@/shared/lib/cn";

/** Простая таблица как на бэкенде: шапка на подложке, пустая — жирная надпись. */
export function BkTable({
  head,
  empty,
  children,
  hasRows,
  right = [],
  emptySub,
  plainEmpty,
}: {
  head: string[];
  empty: string;
  hasRows: boolean;
  /** Номера столбцов с выравниванием вправо (суммы). */
  right?: number[];
  children?: ReactNode;
  /** Пояснение под надписью пустой таблицы. */
  emptySub?: ReactNode;
  /** Пустая — серой строкой (как «Строк нет» в смете), а не крупной надписью по центру. */
  plainEmpty?: boolean;
}) {
  const ref = useRef<HTMLTableElement>(null);
  useCellLabels(ref);
  return (
    <div className="relative overflow-x-auto rounded-ctl">
      <table ref={ref} className="dt-resp w-full text-[14px]">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th
                key={i}
                className={cn(
                  "border-b border-line bg-surface2 px-3 py-2.5 text-left text-[12.5px] font-semibold whitespace-nowrap text-muted",
                  right.includes(i) && "text-right",
                )}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hasRows ? (
            children
          ) : (
            <tr>
              {plainEmpty ? (
                <td colSpan={head.length} className="px-3 py-2.5 text-muted">
                  {empty}
                </td>
              ) : (
                <td colSpan={head.length} className="px-4 py-10 text-left">
                  <h2 className="font-head text-[18px] font-bold text-ink">{empty}</h2>
                  {emptySub && <p className="mt-1.5 text-muted">{emptySub}</p>}
                </td>
              )}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/** Ячейка таблицы бэкенда. */
export function Td({
  children,
  right,
  className,
}: {
  children?: ReactNode;
  right?: boolean;
  className?: string;
}) {
  return (
    <td
      className={cn(
        "border-b border-line px-3 py-2.5 align-middle",
        right && "text-right tabular-nums",
        className,
      )}
    >
      {children}
    </td>
  );
}

/** Кнопки-фильтры «Все / Мои / Просрочено». */
export function Chips<K extends string>({
  items,
  value,
  onChange,
}: {
  items: [K, string][];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <div className="mb-2.5 flex flex-wrap gap-1.5">
      {items.map(([k, label]) => (
        <button
          key={k}
          type="button"
          onClick={() => onChange(k)}
          className={cn(
            "inline-flex min-h-8 items-center rounded-full border px-3 text-[13px] transition-colors",
            value === k
              ? "border-chip-on bg-chip-on font-semibold text-chip-on-ink"
              : "border-line bg-surface text-ink hover:border-green",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
