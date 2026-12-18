import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import type { crudQueries } from "@/shared/lib/crudQueries";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { formatMoney } from "@/shared/lib/money";
import { Alert, Button, Card, ConfirmDialog, Field, HeadCard, Input } from "@/shared/ui";

export interface DictField {
  name: string;
  label: string;
  type?: "text" | "money" | "textarea";
  required?: boolean;
  initial?: string;
}

interface Item {
  id: number;
  name: string;
  description?: string;
  price?: string | number | null;
  unit?: string;
}

export type DictQueries = ReturnType<typeof crudQueries<Item, Record<string, unknown>>>;

const blank = (fields: DictField[]) =>
  Object.fromEntries(fields.map((f) => [f.name, f.initial ?? ""]));

/** Справочник как ops/dict.html у бэкенда: шапка, список с «×» и карточка «Добавить». */
export function DictPage({
  title,
  queries,
  fields,
  editPerm,
}: {
  title: string;
  queries: DictQueries;
  fields: DictField[];
  editPerm: string;
}) {
  const canEdit = usePermission(editPerm);
  const list = queries.useList({ ...LOOKUP_PAGE, ordering: "name" });
  const create = queries.useCreate();
  const remove = queries.useRemove();
  const [values, setValues] = useState<Record<string, string>>(() => blank(fields));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [drop, setDrop] = useState<Item | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const items = list.data?.results ?? [];

  const toForm = () => {
    form.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    form.current?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const miss = Object.fromEntries(
      fields
        .filter((f) => f.required && !values[f.name]?.trim())
        .map((f) => [f.name, "Обязательное поле."]),
    );
    setErrors(miss);
    if (Object.keys(miss).length) return;
    const data = Object.fromEntries(fields.map((f) => [f.name, values[f.name]?.trim() ?? ""]));
    create.mutate(data, {
      onSuccess: () => {
        setValues(blank(fields));
        toast.success("Добавлено");
      },
    });
  };

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="flex justify-end">
          <Button variant="primary" size="sm" onClick={toForm}>
            + Добавить
          </Button>
        </div>
      )}
      <HeadCard title={title} />
      <Card>
        {list.error && <Alert>{getErrorMessage(list.error)}</Alert>}
        {list.isLoading ? (
          <div className="h-16 animate-pulse rounded-ctl bg-surface2" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <tbody>
                {items.map((i) => (
                  <tr key={i.id} className="pop-in border-b border-line last:border-0">
                    <td className="px-3 py-2.5">
                      <strong>{i.name}</strong>
                      {i.description && (
                        <div className="text-[13px] text-muted">{i.description}</div>
                      )}
                    </td>
                    {i.price != null && (
                      <td className="px-3 py-2.5 text-right whitespace-nowrap tabular-nums">
                        {formatMoney(i.price, "")} / {i.unit}
                      </td>
                    )}
                    {canEdit && (
                      <td className="w-px px-3 py-2.5 text-right">
                        <Button
                          size="sm"
                          className="px-2"
                          aria-label={`Удалить ${i.name}`}
                          onClick={() => setDrop(i)}
                        >
                          <X size={15} />
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
                {!items.length && !list.error && (
                  <tr>
                    <td className="px-3 py-2.5 text-muted">Пока пусто</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {canEdit && (
        <form ref={form} noValidate onSubmit={submit}>
          <Card className="space-y-3">
            <h3 className="font-head text-[17px] font-bold">Добавить</h3>
            {create.error && <Alert>{getErrorMessage(create.error)}</Alert>}
            {fields.map((f) => {
              const props = {
                value: values[f.name] ?? "",
                "aria-invalid": !!errors[f.name] || undefined,
                onChange: (e: { target: { value: string } }) => {
                  setValues((v) => ({ ...v, [f.name]: e.target.value }));
                  setErrors((er) => ({ ...er, [f.name]: "" }));
                },
              };
              return (
                <Field key={f.name} label={`${f.label}:`} error={errors[f.name]}>
                  {f.type === "textarea" ? (
                    <textarea
                      rows={3}
                      className="w-full rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none focus:border-green aria-invalid:border-bad"
                      {...props}
                    />
                  ) : (
                    <Input
                      {...props}
                      {...(f.type === "money" && {
                        type: "number",
                        min: 0,
                        step: "0.01",
                        inputMode: "decimal",
                      })}
                    />
                  )}
                </Field>
              );
            })}
            <Button type="submit" variant="primary" disabled={create.isPending}>
              Добавить
            </Button>
          </Card>
        </form>
      )}

      <ConfirmDialog
        open={!!drop}
        onOpenChange={(o) => !o && setDrop(null)}
        title="Удалить запись"
        confirmLabel="Удалить"
        danger
        pending={remove.isPending}
        onConfirm={() =>
          drop &&
          remove.mutate(drop.id, {
            onSuccess: () => setDrop(null),
            onError: (e) => toast.error(getErrorMessage(e)),
          })
        }
      >
        Удалить «{drop?.name}»?
      </ConfirmDialog>
    </div>
  );
}
