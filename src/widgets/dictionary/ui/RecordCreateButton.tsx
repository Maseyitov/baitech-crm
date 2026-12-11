import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { hasPermission, useMe } from "@/entities/session";
import type { crudQueries } from "@/shared/lib/crudQueries";
import { Button, Modal } from "@/shared/ui";
import { emptyValues, normalize } from "../model/normalize";
import type { DictionaryConfig } from "../model/types";
import { DictionaryForm } from "./DictionaryForm";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- тип входных данных задаёт ресурс
type Queries<T extends { id: number }> = ReturnType<typeof crudQueries<T, any>>;

/** Создание единственной записи (паспорт объекта) с той же формой, что в таблице. */
export function RecordCreateButton<T extends { id: number }>({
  config,
  queries,
  fixed,
  children,
}: {
  config: DictionaryConfig<T>;
  queries: Queries<T>;
  fixed?: Record<string, number>;
  children: ReactNode;
}) {
  const { data: me } = useMe();
  const [open, setOpen] = useState(false);
  const create = queries.useCreate();
  const perm = config.createPerm ?? config.editPerm;
  if (!perm || !hasPermission(me, perm)) return null;

  const fields = config.fields.filter(
    (f) => (!f.perm || hasPermission(me, f.perm)) && !(fixed && f.name in fixed),
  );
  const initial = { ...emptyValues(fields), ...config.defaults?.() };

  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <Plus size={16} /> {children}
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={`Добавить ${config.noun.acc}`}
        size={config.formSize ?? "md"}
      >
        {open && (
          <DictionaryForm
            fields={fields}
            initial={initial}
            wide={config.formSize === "lg"}
            submitLabel="Добавить"
            pending={create.isPending}
            onCancel={() => setOpen(false)}
            onSubmit={(values, setServerErrors) =>
              create.mutate({ ...normalize(fields, values), ...fixed } as never, {
                onSuccess: () => {
                  toast.success("Запись добавлена");
                  setOpen(false);
                },
                onError: (e) => {
                  const message = setServerErrors(e);
                  if (message) toast.error(message);
                },
              })
            }
          />
        )}
      </Modal>
    </>
  );
}
