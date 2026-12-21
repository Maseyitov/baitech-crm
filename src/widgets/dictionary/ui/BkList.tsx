import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { getErrorMessage, type ListQuery } from "@/shared/api";
import { hasPermission, useMe } from "@/entities/session";
import type { crudQueries } from "@/shared/lib/crudQueries";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, BkTable, Card, CardTitle, Chips, Td } from "@/shared/ui";
import type { DictionaryConfig } from "../model/types";
import { InlineCreate } from "./InlineCreate";
import { RecordEditButton } from "./RecordEditButton";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- тип входных данных задаёт ресурс
type Queries<T extends { id: number }> = ReturnType<typeof crudQueries<T, any>>;

/** Столбец: ключ колонки конфига или свой столбец. */
export type BkCol<T> =
  string | { key?: string; header: string; cell?: (row: T) => ReactNode; right?: boolean };

export interface BkFormSpec {
  title: string;
  /** Поля формы в порядке бэкенда. */
  only?: string[];
  labels?: Record<string, string>;
  submitLabel?: string;
  narrow?: boolean;
  id: string;
  after?: ReactNode;
  actions?: ReactNode;
  values?: Record<string, string | boolean>;
}

/**
 * Список раздела как на странице объекта бэкенда: карточка с заголовком, простая таблица
 * (пустая — жирная надпись), под ней отдельная карточка с формой добавления.
 */
export function BkList<T extends { id: number }>({
  title,
  head,
  config,
  queries,
  fixed,
  cols,
  empty,
  params,
  chips,
  filter,
  form,
  before,
  plainEmpty,
  emptySub,
  hideEmpty,
}: {
  title?: ReactNode;
  /** Справа от заголовка (кнопка «CSV»). */
  head?: ReactNode;
  config: DictionaryConfig<T>;
  queries: Queries<T>;
  fixed: Record<string, number>;
  cols: BkCol<T>[];
  empty: string;
  params?: ListQuery;
  chips?: { items: [string, string][]; test: (key: string, row: T) => boolean };
  filter?: (row: T) => boolean;
  form?: BkFormSpec;
  /** Внутри карточки над таблицей. */
  before?: ReactNode;
  plainEmpty?: boolean;
  emptySub?: ReactNode;
  /** Без строк карточку не показывать (как «Дополнительные работы» на бэкенде). */
  hideEmpty?: boolean;
}) {
  const { data: me } = useMe();
  const [chip, setChip] = useState(chips?.items[0][0] ?? "");
  const { data, error } = queries.useList({
    ...LOOKUP_PAGE,
    ordering: config.defaultOrdering,
    ...fixed,
    ...params,
  });
  const canEdit = !!config.editPerm && hasPermission(me, config.editPerm);
  const rows = (data?.results ?? []).filter(
    (r) => (!filter || filter(r)) && (!chips || chips.test(chip, r)),
  );
  const columns = cols.map((c) => {
    const key = typeof c === "string" ? c : c.key;
    const base = key ? config.columns.find((x) => x.key === key) : undefined;
    return {
      header: typeof c === "string" ? String(base?.header ?? c) : c.header,
      cell: (typeof c !== "string" && c.cell) || base?.cell || (() => "—"),
      right: typeof c !== "string" && !!c.right,
    };
  });
  const head_ = columns.map((c) => c.header);
  if (canEdit) head_.push("");

  const hide = hideEmpty && !error && rows.length === 0;
  return (
    <>
      {!hide && (
        <Card>
          {(title || head) && (
            <div className="flex items-center justify-between gap-3">
              {title && <CardTitle>{title}</CardTitle>}
              {head}
            </div>
          )}
          {before}
          {chips && <Chips items={chips.items} value={chip} onChange={setChip} />}
          {error ? (
            <Alert>{getErrorMessage(error)}</Alert>
          ) : !data ? (
            // Пока список грузится — заглушка, а не «записей нет»: так не мелькает неправда
            // и форма под списком не прыгает вниз, когда строки придут.
            <div className="mt-3 space-y-2" aria-busy="true" aria-label="Загрузка">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-11 animate-pulse rounded-ctl bg-surface2" />
              ))}
            </div>
          ) : (
            <BkTable
              head={head_}
              empty={empty}
              plainEmpty={plainEmpty}
              emptySub={emptySub}
              hasRows={rows.length > 0}
              right={columns.flatMap((c, i) => (c.right ? [i] : []))}
            >
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-row-hover">
                  {columns.map((c, i) => (
                    <Td key={i} right={c.right}>
                      {c.cell(r)}
                    </Td>
                  ))}
                  {canEdit && (
                    <Td className="w-px text-right">
                      <RecordEditButton config={config} queries={queries} item={r} compact />
                    </Td>
                  )}
                </tr>
              ))}
            </BkTable>
          )}
        </Card>
      )}
      {form && (
        <InlineCreate
          title={form.title}
          id={form.id}
          config={config}
          queries={queries}
          fixed={fixed}
          only={form.only}
          labels={form.labels}
          submitLabel={form.submitLabel}
          narrow={form.narrow}
          after={form.after}
          actions={form.actions}
          values={form.values}
        />
      )}
    </>
  );
}

/** Статус прямо в строке таблицы: выбор сразу сохраняется (как select onchange=submit у бэкенда). */
export function InlineSelect<T extends { id: number }>({
  queries,
  item,
  field,
  options,
  disabled,
}: {
  queries: Queries<T>;
  item: T;
  field: keyof T & string;
  options: { code: string; label: string }[];
  disabled?: boolean;
}) {
  const update = queries.useUpdate();
  const value = String(item[field] ?? "");
  if (disabled) return <>{options.find((o) => o.code === value)?.label ?? value}</>;
  return (
    <select
      className="bk-native h-8 rounded-ctl border border-field bg-field-bg px-2 text-[13px]"
      value={value}
      disabled={update.isPending}
      onChange={(e) =>
        update.mutate({ id: item.id, data: { [field]: e.target.value } } as never, {
          onError: (err) => toast.error(getErrorMessage(err)),
        })
      }
    >
      {options.map((o) => (
        <option key={o.code} value={o.code}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
