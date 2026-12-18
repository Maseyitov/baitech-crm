import { forwardRef, useState, type FormEvent, type ReactNode } from "react";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Card } from "./Card";
import { Checkbox } from "./Checkbox";
import { Field } from "./Field";
import { formInitial, type FormSpec, type FormValues } from "./formSpec";
import { Input } from "./Input";
import { Select } from "./Select";

/**
 * Форма карточкой как у бэкенда («Добавить», «Новый склад», «Новый рейс»):
 * подписи «Поле:», своя проверка обязательных полей, ошибка сервера сверху.
 * onSubmit возвращает true, если форму можно очистить.
 */
export const FormCard = forwardRef<
  HTMLFormElement,
  {
    title: string;
    fields: FormSpec[];
    submit: string;
    pending?: boolean;
    error?: unknown;
    errorText?: (e: unknown) => string;
    onSubmit: (values: FormValues) => Promise<boolean> | boolean;
    children?: ReactNode;
  }
>(function FormCard({ title, fields, submit, pending, error, errorText, onSubmit, children }, ref) {
  const [values, setValues] = useState<FormValues>(() => formInitial(fields));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (name: string, v: string | boolean) => {
    setValues((x) => ({ ...x, [name]: v }));
    setErrors((x) => ({ ...x, [name]: "" }));
  };
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const miss = Object.fromEntries(
      fields
        .filter((f) => f.required && !String(values[f.name] ?? "").trim())
        .map((f) => [f.name, "Обязательное поле."]),
    );
    setErrors(miss);
    if (Object.keys(miss).length) return;
    if (await onSubmit(values)) setValues(formInitial(fields));
  };

  return (
    <form ref={ref} noValidate onSubmit={send}>
      <Card className="space-y-3">
        <h3 className="font-head text-[17px] font-bold">{title}</h3>
        {!!error && <Alert>{errorText ? errorText(error) : String(error)}</Alert>}
        {fields.map((f) => {
          const v = values[f.name];
          const invalid = !!errors[f.name] || undefined;
          if (f.type === "checkbox")
            return (
              <Checkbox
                key={f.name}
                label={`${f.label}:`}
                checked={!!v}
                onChange={(e) => set(f.name, e.target.checked)}
              />
            );
          const control =
            f.type === "select" ? (
              <Select
                value={String(v)}
                aria-invalid={invalid}
                onChange={(e) => set(f.name, e.target.value)}
              >
                {f.empty !== null && <option value="">{f.empty ?? "---------"}</option>}
                {(f.options ?? []).map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.label}
                  </option>
                ))}
              </Select>
            ) : f.type === "textarea" ? (
              <textarea
                rows={3}
                value={String(v)}
                aria-invalid={invalid}
                onChange={(e) => set(f.name, e.target.value)}
                className="w-full rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none focus:border-green aria-invalid:border-bad"
              />
            ) : (
              <Input
                value={String(v)}
                aria-invalid={invalid}
                onChange={(e) => set(f.name, e.target.value)}
                {...(f.type === "date" && { type: "date", className: "sm:max-w-[220px]" })}
                {...(f.type === "datetime" && {
                  type: "datetime-local",
                  className: "sm:max-w-[220px]",
                })}
                {...((f.type === "number" || f.type === "money") && {
                  type: "number",
                  min: 0,
                  step: f.type === "money" ? "0.01" : "any",
                  inputMode: "decimal" as const,
                })}
              />
            );
          return (
            <Field key={f.name} label={`${f.label}:`} error={errors[f.name]}>
              {control}
            </Field>
          );
        })}
        {children}
        <Button type="submit" variant="primary" disabled={pending}>
          {submit}
        </Button>
      </Card>
    </form>
  );
});
