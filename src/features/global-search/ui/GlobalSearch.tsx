import { useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Building2, Package, Search, UserRound, X } from "lucide-react";
import { getErrorMessage } from "@/shared/api";
import { useDebounced } from "@/shared/lib/useDebounced";
import { searchApi } from "../api/searchApi";

const MIN = 2;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="py-1">
      <div className="px-3 pt-1.5 pb-1 text-xs font-medium text-muted">{title}</div>
      {children}
    </div>
  );
}

function Hit({
  to,
  icon,
  title,
  sub,
  onPick,
}: {
  to: string;
  icon: ReactNode;
  title: string;
  sub?: string;
  onPick: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onPick}
      className="flex items-center gap-2.5 rounded-ctl px-3 py-2 text-sm hover:bg-surface2 focus:bg-surface2 focus:outline-none"
    >
      <span className="grid size-8 flex-none place-items-center rounded-lg bg-accent-soft text-navy">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium">{title}</span>
        {sub && <span className="block truncate text-xs text-muted">{sub}</span>}
      </span>
    </Link>
  );
}

export function GlobalSearch({
  autoFocus,
  onPick,
}: { autoFocus?: boolean; onPick?: () => void } = {}) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const q = useDebounced(value.trim(), 300);

  const { data, isFetching, isError, error } = useQuery({
    queryKey: ["search", q],
    queryFn: () => searchApi.search(q),
    enabled: q.length >= MIN,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const close = () => setOpen(false);
  const pick = () => {
    setValue("");
    close();
    onPick?.();
  };
  const total = data ? data.projects.length + data.products.length + data.clients.length : 0;
  const show = open && value.trim().length >= MIN;

  return (
    <div
      ref={boxRef}
      className="relative w-full"
      onBlur={(e) => !boxRef.current?.contains(e.relatedTarget) && close()}
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <Search
        size={18}
        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Поиск по объектам, товарам, клиентам"
        aria-label="Глобальный поиск"
        aria-expanded={show}
        aria-controls={listId}
        className="min-h-10 w-full rounded-full border border-transparent bg-surface2 pr-8 pl-9 text-sm transition-[background-color,border-color,box-shadow] outline-none placeholder:text-muted/70 hover:border-line focus:border-green focus:bg-surface focus:ring-3 focus:ring-green/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue("")}
          className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded text-muted hover:text-ink"
          aria-label="Очистить поиск"
        >
          <X size={15} />
        </button>
      )}

      {show && (
        <div
          id={listId}
          className="absolute top-full right-0 left-0 z-30 mt-1.5 max-h-[70vh] overflow-y-auto rounded-card border border-line bg-surface p-1.5 shadow-card"
        >
          {isError ? (
            <p className="px-3 py-3 text-sm text-bad">{getErrorMessage(error)}</p>
          ) : !data || (isFetching && q !== value.trim()) ? (
            <p className="px-3 py-3 text-sm text-muted">Ищем…</p>
          ) : total === 0 ? (
            <p className="px-3 py-3 text-sm text-muted">Ничего не нашлось по запросу «{q}».</p>
          ) : (
            <>
              {data.projects.length > 0 && (
                <Group title="Объекты">
                  {data.projects.map((p) => (
                    <Hit
                      key={p.id}
                      to={`/projects/${p.id}`}
                      icon={<Building2 size={16} />}
                      title={p.name}
                      sub={[p.code, p.customer].filter(Boolean).join(" · ")}
                      onPick={pick}
                    />
                  ))}
                </Group>
              )}
              {data.products.length > 0 && (
                <Group title="Товары">
                  {data.products.map((p) => (
                    <Hit
                      key={p.id}
                      to={`/catalog/${p.id}`}
                      icon={<Package size={16} />}
                      title={p.name}
                      sub={p.sku}
                      onPick={pick}
                    />
                  ))}
                </Group>
              )}
              {data.clients.length > 0 && (
                <Group title="Клиенты">
                  {data.clients.map((c) => (
                    <Hit
                      key={c.id}
                      to={`/sales/clients/${c.id}`}
                      icon={<UserRound size={16} />}
                      title={c.name ?? c.full_name ?? `Клиент #${c.id}`}
                      sub={[c.company, c.phone].filter(Boolean).join(" · ")}
                      onPick={pick}
                    />
                  ))}
                </Group>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
