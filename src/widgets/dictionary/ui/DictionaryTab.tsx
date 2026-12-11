import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { usePermission } from "@/entities/session";
import { getErrorMessage, statusOf } from "@/shared/api";
import type { crudQueries } from "@/shared/lib/crudQueries";
import { DEFAULT_PAGE_SIZE, useListParams } from "@/shared/lib/useListParams";
import {
  Alert,
  Button,
  ConfirmDialog,
  DataTable,
  Empty,
  Modal,
  Pagination,
  SearchInput,
  Toolbar,
  type Column,
} from "@/shared/ui";
import type { DictionaryConfig } from "../model/types";
import { DictionaryForm } from "./DictionaryForm";
import { normalize } from "../model/normalize";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- тип входных данных задаёт конкретный справочник
type Queries<T extends { id: number }> = ReturnType<typeof crudQueries<T, any>>;

export function DictionaryTab<T extends { id: number }>({
  config,
  queries,
}: {
  config: DictionaryConfig<T>;
  queries: Queries<T>;
}) {
  const canEdit = usePermission(config.editPerm);
  const list = useListParams();
  const ordering = list.ordering || config.defaultOrdering;
  const { data, isFetching, isError, error } = queries.useList({
    ...list.query,
    ...(ordering && { ordering }),
  });
  const create = queries.useCreate();
  const update = queries.useUpdate();
  const remove = queries.useRemove();

  const [editing, setEditing] = useState<T | "new" | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);

  const actions: Column<T> = {
    key: "actions",
    header: <span className="sr-only">Действия</span>,
    className: "w-px whitespace-nowrap text-right",
    cell: (item) => (
      <div className="flex justify-end gap-1">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setEditing(item)}
          aria-label={`Изменить ${config.noun.acc}`}
          title="Изменить"
        >
          <Pencil size={15} />
        </Button>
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
      </div>
    ),
  };

  const isNew = editing === "new";

  return (
    <div>
      <Toolbar
        actions={
          canEdit && (
            <Button variant="primary" onClick={() => setEditing("new")}>
              <Plus size={18} /> Добавить {config.noun.acc}
            </Button>
          )
        }
      >
        <SearchInput
          value={list.search}
          onChange={(search) => list.set({ search })}
          placeholder={config.searchPlaceholder}
        />
      </Toolbar>

      {isError ? (
        <Alert>{getErrorMessage(error)}</Alert>
      ) : (
        <div className="space-y-3">
          <DataTable
            rows={data?.results}
            columns={canEdit ? [...config.columns, actions] : config.columns}
            rowKey={(r) => r.id}
            loading={isFetching}
            ordering={ordering}
            onOrderingChange={(o) => list.set({ ordering: o })}
            empty={
              <Empty title={list.search ? "Ничего не нашлось" : "Справочник пуст"}>
                {list.search
                  ? "Измените запрос."
                  : canEdit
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

      <Modal
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={isNew ? `Новая запись: ${config.noun.one}` : `Изменить ${config.noun.acc}`}
      >
        {editing !== null && (
          <DictionaryForm
            fields={config.fields}
            initial={isNew ? undefined : config.toValues(editing)}
            submitLabel={isNew ? "Добавить" : "Сохранить"}
            pending={create.isPending || update.isPending}
            onCancel={() => setEditing(null)}
            onSubmit={(values, setServerErrors) => {
              const payload = normalize(config.fields, values);
              const done = () => {
                toast.success(isNew ? "Запись добавлена" : "Изменения сохранены");
                setEditing(null);
              };
              const fail = (e: unknown) => {
                const message = setServerErrors(e);
                if (message) toast.error(message);
              };
              if (isNew) create.mutate(payload as never, { onSuccess: done, onError: fail });
              else
                update.mutate(
                  { id: editing.id, data: payload as never },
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
