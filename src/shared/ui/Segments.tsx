import { cn } from "@/shared/lib/cn";

/** Переключатель разделов внутри карточки (без смены адреса). */
export function Segments<K extends string>({
  items,
  value,
  onChange,
}: {
  items: [K, string][];
  value: K;
  onChange: (key: K) => void;
}) {
  return (
    <div
      role="tablist"
      className="mb-4 flex [scrollbar-width:thin] gap-0.5 overflow-x-auto border-b border-line"
    >
      {items.map(([key, label]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={cn(
            "cursor-pointer border-b-3 border-transparent px-3 py-2 text-sm font-medium whitespace-nowrap text-muted hover:text-navy",
            value === key && "border-green text-navy",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
