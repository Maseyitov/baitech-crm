import { useState } from "react";
import { toast } from "sonner";
import { hasPermission, useMe } from "@/entities/session";
import type { crudQueries } from "@/shared/lib/crudQueries";
import { cn } from "@/shared/lib/cn";
import { Card, CardTitle } from "@/shared/ui";
import { emptyValues, normalize } from "../model/normalize";
import type { DictionaryConfig } from "../model/types";
import { DictionaryForm } from "./DictionaryForm";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- тип входных данных задаёт ресурс
type Queries<T extends { id: number }> = ReturnType<typeof crudQueries<T, any>>;

/**
 * Форма добавления прямо на странице, под списком — как «Записать препятствие» на бэкенде.
 * only — какие поля показать (по умолчанию все поля конфига, кроме fixed).
 */
export function InlineCreate<T extends { id: number }>({
  title,
  config,
  queries,
  fixed,
  only,
  submitLabel = "Добавить",
  id,
  narrow,
}: {
  title: string;
  config: DictionaryConfig<T>;
  queries: Queries<T>;
  fixed?: Record<string, number>;
  only?: string[];
  submitLabel?: string;
  /** Якорь для кнопки «+ Добавить» сверху страницы. */
  id?: string;
  /** Поля не во всю ширину, как в формах бэкенда. */
  narrow?: boolean;
}) {
  const { data: me } = useMe();
  const create = queries.useCreate();
  const [round, setRound] = useState(0); // новый ключ — пустая форма после добавления
  const perm = config.createPerm ?? config.editPerm;
  if (!perm || !hasPermission(me, perm)) return null;

  const fields = config.fields.filter(
    (f) =>
      (!f.perm || hasPermission(me, f.perm)) &&
      !(fixed && f.name in fixed) &&
      (!only || only.includes(f.name)),
  );
  return (
    <Card id={id} className={cn("bk-form scroll-mt-20", narrow && "bk-narrow")}>
      <CardTitle>{title}</CardTitle>
      <DictionaryForm
        key={round}
        fields={fields}
        initial={{ ...emptyValues(fields), ...config.defaults?.() }}
        submitLabel={submitLabel}
        pending={create.isPending}
        autoFocus={false}
        onSubmit={(values, setServerErrors) =>
          create.mutate({ ...normalize(fields, values), ...fixed } as never, {
            onSuccess: () => {
              toast.success("Запись добавлена");
              setRound((r) => r + 1);
            },
            onError: (e) => {
              const msg = setServerErrors(e);
              if (msg) toast.error(msg);
            },
          })
        }
      />
    </Card>
  );
}
