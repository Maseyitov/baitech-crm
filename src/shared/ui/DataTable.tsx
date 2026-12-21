import { useRef, type ReactNode } from "react";
import { useCellLabels } from "@/shared/lib/useCellLabels";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/shared/lib/cn";

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Поле для ?ordering=; если задано, по заголовку можно сортировать. */
  sort?: string;
  className?: string;
}

interface DataTableProps<T> {
  rows: T[] | undefined;
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string | undefined;
  loading?: boolean;
  ordering?: string;
  onOrderingChange?: (ordering: string) => void;
  empty?: ReactNode;
}

function SortIcon({ field, ordering }: { field: string; ordering?: string }) {
  if (ordering === field) return <ArrowUp size={13} />;
  if (ordering === `-${field}`) return <ArrowDown size={13} />;
  return <ArrowUpDown size={13} className="opacity-40" />;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  onRowClick,
  rowClassName,
  loading,
  ordering,
  onOrderingChange,
  empty,
}: DataTableProps<T>) {
  const ref = useRef<HTMLTableElement>(null);
  useCellLabels(ref);
  const toggleSort = (field: string) =>
    onOrderingChange?.(ordering === field ? `-${field}` : ordering === `-${field}` ? "" : field);

  return (
    <div className="relative overflow-x-auto rounded-card border border-line bg-surface shadow-card">
      <table ref={ref} className="dt-resp w-full border-collapse text-left">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                className={cn(
                  "border-b border-line bg-surface2 px-3 py-2.5 align-bottom text-[12.5px] font-semibold text-navy",
                  c.className,
                )}
                aria-sort={
                  c.sort && ordering?.replace("-", "") === c.sort
                    ? ordering.startsWith("-")
                      ? "descending"
                      : "ascending"
                    : undefined
                }
              >
                {c.sort && onOrderingChange ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(c.sort!)}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-green"
                  >
                    {c.header} <SortIcon field={c.sort} ordering={ordering} />
                  </button>
                ) : (
                  c.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cn("rows-in transition-opacity", loading && rows && "opacity-60")}>
          {!rows &&
            loading &&
            Array.from({ length: 5 }, (_, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.key} className="border-b border-row px-3 py-3">
                    <span className="block h-4 w-3/4 animate-pulse rounded bg-surface2" />
                  </td>
                ))}
              </tr>
            ))}
          {rows?.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick && (() => onRowClick(row))}
              className={cn(
                "last:[&>td]:border-b-0",
                onRowClick && "cursor-pointer hover:[&>td]:bg-row-hover",
                rowClassName?.(row),
              )}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn("border-b border-row px-3 py-2.5 align-top text-sm", c.className)}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
          {rows?.length === 0 && (
            <tr>
              <td colSpan={columns.length}>{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
