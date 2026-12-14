import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { hasPermission, useMe } from "@/entities/session";
import type { crudQueries } from "@/shared/lib/crudQueries";
import { Button, Modal } from "@/shared/ui";
import { changedFields, toFormValues } from "../model/normalize";
import type { DictionaryConfig } from "../model/types";
import { DictionaryForm } from "./DictionaryForm";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- тип входных данных задаёт ресурс
type Queries<T extends { id: number }> = ReturnType<typeof crudQueries<T, any>>;

/** «Изменить» на странице записи: та же форма, что в таблице, PATCH только изменённых полей. */
export function RecordEditButton<T extends { id: number }>({
  config,
  queries,
  item,
  compact,
  label = "Изменить",
  className,
  icon = true,
}: {
  config: DictionaryConfig<T>;
  queries: Queries<T>;
  item: T;
  /** Маленькая кнопка в строке списка. */
  compact?: boolean;
  label?: string;
  className?: string;
  icon?: boolean;
}) {
  const { data: me } = useMe();
  const [open, setOpen] = useState(false);
  const update = queries.useUpdate();
  if (!config.editPerm || !hasPermission(me, config.editPerm)) return null;

  const fields = config.fields.filter((f) => !f.perm || hasPermission(me, f.perm));
  const initial =
    config.toValues?.(item) ?? toFormValues(fields, item as unknown as Record<string, unknown>);

  return (
    <>
      <Button
        size={compact ? "sm" : undefined}
        className={className ?? (compact ? "min-h-[26px] px-2 text-[12px] font-bold" : undefined)}
        onClick={() => setOpen(true)}
      >
        {icon && <Pencil size={compact ? 12 : 16} />} {label}
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={`Изменить ${config.noun.acc}`}
        size={config.formSize ?? "md"}
      >
        {open && (
          <DictionaryForm
            fields={fields}
            initial={initial}
            wide={config.formSize === "lg"}
            submitLabel="Сохранить"
            pending={update.isPending}
            onCancel={() => setOpen(false)}
            onSubmit={(values, setServerErrors) => {
              const data = changedFields(fields, values, initial);
              if (Object.keys(data).length === 0) return setOpen(false);
              update.mutate(
                { id: item.id, data: data as never },
                {
                  onSuccess: () => {
                    toast.success("Изменения сохранены");
                    setOpen(false);
                  },
                  onError: (e) => {
                    const message = setServerErrors(e);
                    if (message) toast.error(message);
                  },
                },
              );
            }}
          />
        )}
      </Modal>
    </>
  );
}
