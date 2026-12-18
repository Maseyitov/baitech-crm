import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { pickHref } from "@/shared/config/pick";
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
  compact,
  plain,
}: {
  config: DictionaryConfig<T>;
  queries: Queries<T>;
  fixed?: Record<string, number>;
  children: ReactNode;
  /** Маленькая кнопка в заголовке блока (у бэкенда .btn.small). */
  compact?: boolean;
  /** Обычная (не зелёная) кнопка без «+». */
  plain?: boolean;
}) {
  const { data: me } = useMe();
  // «+» в шапке ведёт на страницу с ?create=1: форма открывается сразу (кроме вложенных форм).
  const [searchParams, setSearchParams] = useSearchParams();
  const [open, setOpen] = useState(
    () => !fixed && !config.pick && !config.createHref && searchParams.get("create") === "1",
  );
  useEffect(() => {
    if (fixed || !searchParams.has("create")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("create");
    setSearchParams(next, { replace: true });
  }, [fixed, searchParams, setSearchParams]);
  const create = queries.useCreate();
  const navigate = useNavigate();
  const perm = config.createPerm ?? config.editPerm;
  if (!perm || !hasPermission(me, perm)) return null;

  const fields = config.fields.filter(
    (f) => (!f.perm || hasPermission(me, f.perm)) && !(fixed && f.name in fixed),
  );
  const initial = { ...emptyValues(fields), ...config.defaults?.() };

  return (
    <>
      <Button
        variant={plain ? undefined : "primary"}
        className={compact ? "min-h-8 px-2.5 text-[13px] font-semibold" : undefined}
        onClick={() =>
          config.createHref && !fixed
            ? navigate(config.createHref)
            : config.pick && !fixed
              ? navigate(pickHref(config.pick))
              : setOpen(true)
        }
      >
        {!plain && <Plus size={16} />} {children}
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
