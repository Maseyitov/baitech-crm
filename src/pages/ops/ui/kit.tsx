import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { useMe } from "@/entities/session";
import { pickHref, type PickKind } from "@/shared/config/pick";
import { useProjects, type ListFilter } from "../filter";
import { Button, Card, Empty, Input, Select, Tabs } from "@/shared/ui";

/** «+ Добавить …» справа сверху: сначала выбор объекта, потом форма на странице объекта. */
export function AddPick({ kind, label }: { kind: PickKind; label: string }) {
  const navigate = useNavigate();
  return (
    <Button size="sm" variant="primary" onClick={() => navigate(pickHref(kind))}>
      {label}
    </Button>
  );
}

export function TopRight({ children }: { children: ReactNode }) {
  return <div className="flex justify-end">{children}</div>;
}

/** Страница раздела с правом: без него — понятная заглушка. */
export function Guard({ perm, children }: { perm: string; children: ReactNode }) {
  const me = useMe().data;
  if (me && !me.permissions.includes(perm))
    return (
      <Card>
        <Empty title="Нет доступа">Попросите руководителя выдать нужные права.</Empty>
      </Card>
    );
  return <>{children}</>;
}

/** Подвкладки раздела (линия как у бэкенда). */
export function HubTabs({ items }: { items: { to: string; label: string }[] }) {
  return <Tabs items={items} />;
}

/** Поиск, объект, статус, «Найти» и кнопка добавления справа — строка фильтров бэкенда. */
export function FilterRow({
  value,
  onChange,
  onApply,
  statuses,
  add,
  placeholder = "Найти в списке",
}: {
  value: ListFilter;
  onChange: (v: ListFilter) => void;
  onApply: () => void;
  statuses?: { code: string; label: string }[];
  add?: ReactNode;
  placeholder?: string;
}) {
  const { list } = useProjects();
  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onApply();
      }}
    >
      <Input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value.q}
        onChange={(e) => onChange({ ...value, q: e.target.value })}
        className="min-w-[200px] flex-1 sm:max-w-[320px]"
      />
      <Select
        aria-label="Объект"
        value={value.project}
        onChange={(e) => onChange({ ...value, project: e.target.value })}
        className="w-auto max-w-[280px] max-sm:w-full max-sm:max-w-none"
      >
        <option value="">Все объекты</option>
        {list.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </Select>
      {statuses && (
        <Select
          aria-label="Статус"
          value={value.status}
          onChange={(e) => onChange({ ...value, status: e.target.value })}
          className="w-auto max-sm:w-full"
        >
          <option value="">Любой статус</option>
          {statuses.map((s) => (
            <option key={s.code} value={s.code}>
              {s.label}
            </option>
          ))}
        </Select>
      )}
      <Button type="submit" size="sm">
        Найти
      </Button>
      {add && <div className="ml-auto">{add}</div>}
    </form>
  );
}
