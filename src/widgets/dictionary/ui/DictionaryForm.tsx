import type { ReactNode } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle } from "lucide-react";
import { useEmployeeDirectory } from "@/entities/employee";
import { useMeta, type Option } from "@/entities/meta";
import { applyServerErrors } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { Button, Checkbox, Field, Input, Select } from "@/shared/ui";
import type { DictionaryField, FormValues } from "../model/types";

const MONEY = /^\d{1,13}([.,]\d{1,2})?$/;
const DECIMAL = /^\d{1,13}([.,]\d{1,3})?$/;
const ID = /^\d+$/;

const fieldSchema = (f: DictionaryField) => {
  if (f.type === "checkbox") return z.boolean();
  let s = z.string().trim();
  if (f.required) s = s.min(1, `Заполните поле «${f.label}»`);
  const clean = (v: string) => v.replace(/\s/g, "");
  if (f.type === "money")
    return s.refine((v) => v === "" || MONEY.test(clean(v)), "Число, например 12500 или 12500.50");
  if (f.type === "decimal")
    return s.refine((v) => v === "" || DECIMAL.test(clean(v)), "Число, например 10 или 2.5");
  if (f.type === "ref" || f.type === "int")
    return s.refine((v) => v === "" || ID.test(v), "Только цифры");
  return s;
};

const buildSchema = (fields: DictionaryField[]) =>
  z.object(Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f)])));

const textareaClass =
  "w-full resize-y rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none focus:border-green focus:ring-3 focus:ring-green/15 aria-invalid:border-bad";

function OptionsSelect({
  field,
  invalid,
  reg,
  current,
}: {
  field: DictionaryField;
  invalid: boolean;
  reg: UseFormRegisterReturn;
  current: string;
}) {
  const { data: meta } = useMeta();
  const options: Option[] =
    typeof field.options === "string" ? (meta?.[field.options] ?? []) : (field.options ?? []);
  return (
    <Select aria-invalid={invalid} {...reg}>
      <option value="">{field.required ? "Выберите…" : "Не указано"}</option>
      {/* Значение, которого нет в списке (старый код), не должно теряться при сохранении. */}
      {current && !options.some((o) => o.code === current) && (
        <option value={current}>{current}</option>
      )}
      {options.map((o) => (
        <option key={o.code} value={o.code}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}

/** Связанная запись из списка (клиент, КП…); без списка — ввод номера. */
function LookupSelect({
  field,
  invalid,
  reg,
  current,
}: {
  field: DictionaryField;
  invalid: boolean;
  reg: UseFormRegisterReturn;
  current: string;
}) {
  const options = field.useOptions?.();
  if (!options)
    return <Input inputMode="numeric" placeholder="Номер" aria-invalid={invalid} {...reg} />;
  return (
    <Select aria-invalid={invalid} {...reg}>
      <option value="">{field.required ? "Выберите…" : "Не указано"}</option>
      {current && !options.some((o) => o.code === current) && (
        <option value={current}>№{current}</option>
      )}
      {options.map((o) => (
        <option key={o.code} value={o.code}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}

/** Сотрудник: список, если есть доступ к сотрудникам, иначе номер. */
function UserSelect({
  field,
  invalid,
  reg,
  current,
}: {
  field: DictionaryField;
  invalid: boolean;
  reg: UseFormRegisterReturn;
  current: string;
}) {
  const { canView, list } = useEmployeeDirectory();
  if (!canView)
    return (
      <Input inputMode="numeric" placeholder="Номер сотрудника" aria-invalid={invalid} {...reg} />
    );
  const missing = current && !list.some((e) => String(e.id) === current);
  return (
    <Select aria-invalid={invalid} {...reg}>
      <option value="">{field.required ? "Выберите сотрудника…" : "Не указан"}</option>
      {missing && <option value={current}>#{current}</option>}
      {list.map((e) => (
        <option key={e.id} value={e.id}>
          {e.full_name}
          {e.is_active ? "" : " (отключён)"}
        </option>
      ))}
    </Select>
  );
}

interface Props {
  fields: DictionaryField[];
  initial: FormValues;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: FormValues, setServerErrors: (e: unknown) => string | null) => void;
  /** Без onCancel кнопки «Отмена» нет (форма прямо на странице). */
  onCancel?: () => void;
  /** Две колонки для длинных форм. */
  wide?: boolean;
  /** Фокус в первое поле при открытии (в окне — да, на странице — нет). */
  autoFocus?: boolean;
  /** Ещё кнопки рядом с основной (как «Зафиксировать базовый план»). */
  actions?: ReactNode;
}

export function DictionaryForm({
  fields,
  initial,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
  wide,
  autoFocus = true,
  actions,
}: Props) {
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(buildSchema(fields)),
    defaultValues: initial,
  });

  const control = (f: DictionaryField, i: number) => {
    const invalid = !!errors[f.name];
    const reg = register(f.name);
    switch (f.type) {
      case "textarea":
        return <textarea rows={3} aria-invalid={invalid} className={textareaClass} {...reg} />;
      case "select":
        return (
          <OptionsSelect
            field={f}
            invalid={invalid}
            reg={reg}
            current={String(getValues(f.name) ?? "")}
          />
        );
      case "lookup":
        return (
          <LookupSelect
            field={f}
            invalid={invalid}
            reg={reg}
            current={String(getValues(f.name) ?? "")}
          />
        );
      case "user":
        return (
          <UserSelect
            field={f}
            invalid={invalid}
            reg={reg}
            current={String(getValues(f.name) ?? "")}
          />
        );
      case "date":
        return <Input type="date" aria-invalid={invalid} {...reg} />;
      case "datetime":
        return <Input type="datetime-local" aria-invalid={invalid} {...reg} />;
      default:
        return (
          <Input
            autoFocus={autoFocus && i === 0}
            inputMode={
              f.type === "money" || f.type === "decimal"
                ? "decimal"
                : f.type === "ref" || f.type === "int"
                  ? "numeric"
                  : undefined
            }
            placeholder={f.placeholder}
            aria-invalid={invalid}
            {...reg}
          />
        );
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) =>
        onSubmit(v, (e) =>
          applyServerErrors(
            e,
            setError,
            fields.map((f) => f.name),
          ),
        ),
      )}
      className={cn("gap-4", wide ? "grid sm:grid-cols-2" : "space-y-4")}
    >
      {fields.map((f, i) => {
        const span = wide && (f.wide || f.type === "textarea") ? "sm:col-span-2" : undefined;
        if (f.type === "checkbox")
          return (
            <div key={f.name} className={cn("self-end pb-2", span)}>
              <Checkbox label={f.label} hint={f.hint} {...register(f.name)} />
              {errors[f.name] && (
                <span className="block text-[12.5px] text-bad">{errors[f.name]?.message}</span>
              )}
            </div>
          );
        return (
          <div key={f.name} className={span}>
            <Field label={f.label} error={errors[f.name]?.message} hint={f.hint}>
              {control(f, i)}
            </Field>
          </div>
        );
      })}
      <div
        className={cn(
          "flex gap-2 pt-1",
          onCancel ? "justify-end" : "justify-start",
          wide && "sm:col-span-2",
        )}
      >
        {onCancel && <Button onClick={onCancel}>Отмена</Button>}
        <Button type="submit" variant="primary" disabled={pending}>
          {pending && <LoaderCircle size={16} className="animate-spin" />}
          {submitLabel}
        </Button>
        {actions}
      </div>
    </form>
  );
}
