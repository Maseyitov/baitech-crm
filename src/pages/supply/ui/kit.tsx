import { useState, type ReactNode } from "react";
import { useProjectOptions } from "@/entities/project";
import { cn } from "@/shared/lib/cn";
import { Badge, Button, Collapse, HeadCard, Hint, Input, Select, Tabs } from "@/shared/ui";
import type { SupplyFilters } from "../data";
import { QUICK, STATUSES, inQuick, type ReqRow, type StatusKey } from "../lib";

const TABS = [
  { to: "/supply/requests", label: "Заявки" },
  { to: "/supply/purchases", label: "Закупки" },
  { to: "/supply/deliveries", label: "Поставки и приёмка" },
];

/**
 * Рамка вкладки «Снабжения» как у бэкенда: шапка с кнопкой «+ …», форма раскрывается
 * под кнопкой плавно и без сдвигов; ниже вкладки и подсказка.
 */
export function SupplyShell({
  add,
  hint,
  children,
}: {
  add?: { label: string; form: (close: () => void) => ReactNode };
  hint: { id: string; what: string; todo: string };
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-4">
      <HeadCard
        title="Снабжение"
        subtitle="Заявки на материалы, закупки и приёмка поставок по всем объектам."
        actions={
          add && (
            <Button
              variant="primary"
              size="sm"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              {add.label}
            </Button>
          )
        }
        below={
          add && (
            <Collapse open={open}>
              <div className="pt-3">{add.form(() => setOpen(false))}</div>
            </Collapse>
          )
        }
      />
      <Tabs items={TABS} />
      <Hint {...hint} />
      {children}
    </div>
  );
}

/** Поиск, объект, статус, «Показать» и быстрые фильтры с количеством. */
export function FilterBar({
  f,
  rows,
  text,
}: {
  f: SupplyFilters;
  rows: ReqRow[];
  text: (r: ReqRow) => string[];
}) {
  const projects = useProjectOptions() ?? [];
  const base = rows.filter((r) => f.match(r, text(r)));
  const count = (k: (typeof QUICK)[number]["key"]) => base.filter((r) => inQuick(r, k)).length;
  return (
    <div className="mb-3 space-y-2.5">
      <form
        className="grid gap-2 md:grid-cols-[1.2fr_1.4fr_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          f.apply();
        }}
      >
        <Input
          type="search"
          aria-label="Найти в списке"
          placeholder="Найти в списке"
          value={f.draft.q}
          onChange={(e) => f.setDraft({ ...f.draft, q: e.target.value })}
        />
        <Select
          aria-label="Объект"
          value={f.draft.project}
          onChange={(e) => f.setDraft({ ...f.draft, project: e.target.value })}
        >
          <option value="">Все объекты</option>
          {projects.map((p) => (
            <option key={p.code} value={p.code}>
              {p.label}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Статус"
          value={f.draft.status}
          onChange={(e) => f.setDraft({ ...f.draft, status: e.target.value as StatusKey | "" })}
        >
          <option value="">Любой статус</option>
          {STATUSES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </Select>
        <Button type="submit">Показать</Button>
      </form>
      <div className="flex flex-wrap gap-1.5" role="group">
        {[{ key: "" as const, label: "Все" }, ...QUICK].map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => f.setQuick(c.key)}
            className={cn(
              "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] transition-colors",
              f.quick === c.key
                ? "border-chip-on bg-chip-on font-semibold text-chip-on-ink"
                : "border-line bg-surface text-ink hover:border-green",
            )}
          >
            {c.label}
            {c.key && <span className="text-[12px] opacity-70">{count(c.key)}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status: StatusKey }) {
  const s = STATUSES.find((x) => x.key === status)!;
  return <Badge tone={s.tone}>{s.label}</Badge>;
}
