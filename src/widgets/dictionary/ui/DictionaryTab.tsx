import { useState } from "react";
import { useNavigate } from "react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { hasPermission, useMe, usePermission } from "@/entities/session";
import { getErrorMessage, statusOf } from "@/shared/api";
import type { crudQueries } from "@/shared/lib/crudQueries";
import { DEFAULT_PAGE_SIZE, useListParams } from "@/shared/lib/useListParams";
import { useLocalListParams } from "@/shared/lib/useLocalListParams";
import {
  Alert,
  Button,
  ConfirmDialog,
  DataTable,
  Empty,
  Input,
  Modal,
  Pagination,
  SearchInput,
  Select,
  Toolbar,
  type Column,
} from "@/shared/ui";
import type { DictionaryConfig, FormValues, ListFilter } from "../model/types";
import { DictionaryForm } from "./DictionaryForm";
import { changedFields, emptyValues, normalize, toFormValues } from "../model/normalize";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- тип входных данных задаёт конкретный справочник
type Queries<T extends { id: number }> = ReturnType<typeof crudQueries<T, any>>;

const filterNames = (c: DictionaryConfig<never>) => [
  ...(c.filters ?? []).map((f) => f.name),
  ...(c.period ? [`${c.period.field}__gte`, `${c.period.field}__lte`] : []),
  ...(c.projectFilter ? ["project"] : []),
];

function FilterSelect({
  filter,
  value,
  onChange,
}: {
  filter: ListFilter;
  value: string;
  onChange: (value: string) => void;
}) {
  const loaded = filter.useOptions?.();
  const options = filter.useOptions ? loaded : filter.options;
  if (!options) return null;
  return (
    <Select
      className="w-auto max-w-60"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={filter.all}
    >
      <option value="">{filter.all}</option>
      {value && !options.some((o) => o.code === value) && <option value={value}>№{value}</option>}
      {options.map((o) => (
        <option key={o.code} value={o.code}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}

export function DictionaryTab<T extends { id: number }>({
  config,
  queries,
  fixed,
}: {
  config: DictionaryConfig<T>;
  queries: Queries<T>;
  /**
   * Вложенный список (строки акта, выплаты по вознаграждению): фильтр и значения
   * для новых записей, например { act: 12 }. Параметры списка тогда не пишутся в адрес.
   */
  fixed?: Record<string, number>;
}) {
  const canEdit = usePermission(config.editPerm ?? "");
  const canCreate = usePermission(config.createPerm ?? config.editPerm ?? "");
  const canDelete = usePermission(config.deletePerm ?? config.editPerm ?? "");
  const navigate = useNavigate();
  const writable = config.fields.length > 0;
  const { data: me } = useMe();
  const allowed = (perm?: string) => !perm || hasPermission(me, perm);
  // Поля, заданные вложенным списком (например клиент на его карточке), в форме не нужны.
  const fields = config.fields.filter((f) => allowed(f.perm) && !(fixed && f.name in fixed));
  const columns = config.columns.filter((c) => allowed(c.perm));
  const urlList = useListParams<string>(filterNames(config as DictionaryConfig<never>));
  const localList = useLocalListParams();
  const list = fixed ? localList : urlList;
  const ordering = list.ordering || config.defaultOrdering;
  const { data, isFetching, isError, error } = queries.useList({
    ...list.query,
    ...fixed,
    ...(ordering && { ordering }),
  });
  const create = queries.useCreate();
  const update = queries.useUpdate();
  const remove = queries.useRemove();

  const [editing, setEditing] = useState<T | "new" | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [viewing, setViewing] = useState<T | null>(null);

  const actions: Column<T> = {
    key: "actions",
    header: <span className="sr-only">Действия</span>,
    className: "w-px whitespace-nowrap text-right",
    cell: (item) => (
      // Клик по кнопкам не должен открывать карточку строки.
      <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
        {canEdit && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setEditing(item)}
            aria-label={`Изменить ${config.noun.acc}`}
            title="Изменить"
          >
            <Pencil size={15} />
          </Button>
        )}
        {canDelete && (
          <Button
            size="sm"
            variant="ghost"
            className="text-bad"
            onClick={() => setDeleting(item)}
            aria-label={`Удалить ${config.noun.acc}`}
            title="Удалить"
          >
            <Trash2 size={15} />
          </Button>
        )}
      </div>
    ),
  };

  const isNew = editing === "new";
  const formValues = (item: T | "new"): FormValues =>
    item === "new"
      ? { ...emptyValues(fields), ...config.defaults?.() }
      : (config.toValues?.(item) ??
        toFormValues(fields, item as unknown as Record<string, unknown>));
  const filtered = list.search || Object.keys(list.values).some((k) => list.values[k]);

  return (
    <div>
      <Toolbar
        actions={
          writable &&
          canCreate && (
            <Button variant="primary" onClick={() => setEditing("new")}>
              <Plus size={18} /> Добавить {config.noun.acc}
            </Button>
          )
        }
      >
        {config.searchPlaceholder && (
          <SearchInput
            value={list.search}
            onChange={(search) => list.set({ search })}
            placeholder={config.searchPlaceholder}
          />
        )}
        {config.filters?.map((f) => (
          <FilterSelect
            key={f.name}
            filter={f}
            value={list.values[f.name] ?? ""}
            onChange={(v) => list.set({ [f.name]: v })}
          />
        ))}
        {config.projectFilter && (
          <Input
            className="w-32"
            inputMode="numeric"
            placeholder="Объект №"
            aria-label="Номер объекта"
            value={list.values.project ?? ""}
            onChange={(e) => list.set({ project: e.target.value.replace(/\D/g, "") })}
          />
        )}
        {config.period && (
          <div className="flex items-center gap-1.5 text-sm text-muted">
            <span>{config.period.label}</span>
            {(["gte", "lte"] as const).map((op) => {
              const name = `${config.period!.field}__${op}`;
              return (
                <Input
                  key={op}
                  type="date"
                  className="w-auto"
                  aria-label={`${config.period!.label} ${op === "gte" ? "с" : "по"}`}
                  value={list.values[name] ?? ""}
                  onChange={(e) => list.set({ [name]: e.target.value })}
                />
              );
            })}
          </div>
        )}
      </Toolbar>

      {isError ? (
        <Alert>{getErrorMessage(error)}</Alert>
      ) : (
        <div className="space-y-3">
          <DataTable
            rows={data?.results}
            columns={writable && (canEdit || canDelete) ? [...columns, actions] : columns}
            rowKey={(r) => r.id}
            loading={isFetching}
            ordering={ordering}
            onOrderingChange={(o) => list.set({ ordering: o })}
            onRowClick={
              config.rowHref
                ? (r) => navigate(config.rowHref!(r))
                : config.details
                  ? setViewing
                  : undefined
            }
            empty={
              <Empty
                title={filtered ? "Ничего не нашлось" : (config.emptyTitle ?? "Записей пока нет")}
              >
                {filtered
                  ? "Измените запрос или фильтры."
                  : writable && canCreate
                    ? `Добавьте первую запись кнопкой «Добавить ${config.noun.acc}».`
                    : undefined}
              </Empty>
            }
          />
          {data && (
            <Pagination
              count={data.count}
              page={list.page}
              pageSize={DEFAULT_PAGE_SIZE}
              onPage={(page) => list.set({ page })}
            />
          )}
        </div>
      )}

      {config.details && (
        <Modal
          open={viewing !== null}
          onOpenChange={(o) => !o && setViewing(null)}
          title={viewing ? config.details.title(viewing) : ""}
          size="lg"
        >
          {viewing && config.details.render(viewing)}
        </Modal>
      )}

      <Modal
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={isNew ? `Новая запись: ${config.noun.one}` : `Изменить ${config.noun.acc}`}
        size={config.formSize ?? "md"}
      >
        {editing !== null && (
          <DictionaryForm
            fields={fields}
            initial={formValues(editing)}
            wide={config.formSize === "lg"}
            submitLabel={isNew ? "Добавить" : "Сохранить"}
            pending={create.isPending || update.isPending}
            onCancel={() => setEditing(null)}
            onSubmit={(values, setServerErrors) => {
              const payload = { ...normalize(fields, values), ...fixed };
              const done = () => {
                toast.success(isNew ? "Запись добавлена" : "Изменения сохранены");
                setEditing(null);
              };
              const fail = (e: unknown) => {
                const message = setServerErrors(e);
                if (message) toast.error(message);
              };
              if (isNew) return create.mutate(payload as never, { onSuccess: done, onError: fail });
              // PATCH: только изменённые поля.
              const changed = changedFields(fields, values, formValues(editing));
              if (Object.keys(changed).length === 0) return setEditing(null);
              update.mutate(
                { id: editing.id, data: changed as never },
                { onSuccess: done, onError: fail },
              );
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Удалить ${config.noun.acc}?`}
        confirmLabel="Удалить"
        danger
        pending={remove.isPending}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast.success("Запись удалена");
              setDeleting(null);
            },
            onError: (e) => {
              toast.error(
                statusOf(e) === 409
                  ? "Нельзя удалить: запись уже используется в других данных. Сначала уберите её оттуда."
                  : getErrorMessage(e),
              );
              setDeleting(null);
            },
          })
        }
      >
        Удаление необратимо. Если запись где-то используется, сервер не даст её удалить.
      </ConfirmDialog>
    </div>
  );
}
