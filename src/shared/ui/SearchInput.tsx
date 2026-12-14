import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { useDebounced } from "@/shared/lib/useDebounced";
import { cn } from "@/shared/lib/cn";

/** Поле поиска, которое отдаёт значение с задержкой, чтобы не слать запрос на каждую букву. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Поиск",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [text, setText] = useState(value);
  const debounced = useDebounced(text, 350);

  // Значение сменили снаружи (например сбросили фильтры) — показываем его.
  const [prev, setPrev] = useState(value);
  if (value !== prev) {
    setPrev(value);
    setText(value);
  }
  useEffect(() => {
    if (debounced.trim() !== value) onChange(debounced.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- реагируем только на ввод
  }, [debounced]);

  return (
    <div className={cn("relative w-full sm:w-64", className)}>
      <Search
        size={17}
        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-h-10 w-full rounded-ctl border border-field bg-field-bg pr-8 pl-9 text-sm outline-none placeholder:text-muted/70 focus:border-green focus:ring-3 focus:ring-green/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          onClick={() => setText("")}
          aria-label="Очистить"
          className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center text-muted hover:text-ink"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
