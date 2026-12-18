import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { hasPermission, useMe, usePermission } from "@/entities/session";
import { getErrorMessage, statusOf } from "@/shared/api";
import { pickHref } from "@/shared/config/pick";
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
  Toolbar,
  type Column,
} from "@/shared/ui";
import type { DictionaryConfig, FormValues } from "../model/types";
import { DictionaryForm } from "./DictionaryForm";
import { FilterSelect, ProjectFilter } from "./filters";
import { changedFields, emptyValues, normalize, toFormValues } from "../model/normalize";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- тип входных данных задаёт конкретный справочник
type Queries<T extends { id: number }> = ReturnType<typeof crudQueries<T, any>>;

const filterNames = (c: DictionaryConfig<never>) => [
  ...(c.filters ?? []).map((f) => f.name),
  ...(c.period ? [`${c.period.field}__gte`, `${c.period.field}__lte`] : []),
  ...(c.projectFilter ? ["project"] : []),
];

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
  // Внутри карточки (fixed) колонка с тем же значением повторялась бы в каждой строке.
  const columns = config.columns.filter((c) => allowed(c.perm) && !(fixed && c.key in fixed));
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

  // «+» в шапке ведёт сюда с ?create=1: форма добавления открывается сразу.
  const [searchParams, setSearchParams] = useSearchParams();
  const [editing, setEditing] = useState<T | "new" | null>(() =>
    !fixed &&
    !config.pick &&
    !config.createHref &&
    searchParams.get("create") === "1" &&
    writable &&
    canCreate
      ? "new"
      : null,
  );
  useEffect(() => {
    if (fixed || !searchParams.has("create")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("create");
    setSearchParams(next, { replace: true });
  }, [fixed, searchParams, setSearchParams]);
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
            <Button
              variant="primary"
              onClick={() =>
                config.createHref && !fixed
                  ? navigate(config.createHref)
                  : config.pick && !fixed
                    ? navigate(pickHref(config.pick))
                    : setEditing("new")
              }
            >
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
        {config.projectFilter && !fixed?.project && (
          <ProjectFilter
            value={list.values.project ?? ""}
            onChange={(v) => list.set({ project: v })}
          />
        )}
        {config.period && (
          <div className="bt-period flex items-center gap-1.5 text-sm text-muted">
            <span className="flex-none">{config.period.label}</span>
            {(["gte", "lte"] as const).map((op) => {
              const name = `${config.period!.field}__${op}`;
              return (
                <Input
                  key={op}
                  type="date"
                  className="w-auto min-w-0 max-sm:flex-1"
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
