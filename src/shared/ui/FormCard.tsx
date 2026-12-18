import { forwardRef, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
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
    title?: string;
    fields: FormSpec[];
    /** box — пунктирная рамка внутри шапки (раскрывающаяся форма «+ Добавить»). */
    variant?: "card" | "box";
    /** Кнопки рядом с «Сохранить», например «Отмена». */
    extra?: ReactNode;
    submit: string;
    pending?: boolean;
    error?: unknown;
    errorText?: (e: unknown) => string;
    onSubmit: (values: FormValues) => Promise<boolean> | boolean;
    children?: ReactNode;
  }
>(function FormCard(
  { title, fields, variant = "card", extra, submit, pending, error, errorText, onSubmit, children },
  ref,
) {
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

  const Box = variant === "box" ? DashedBox : Card;
  return (
    <form ref={ref} noValidate onSubmit={send}>
      <Box className="space-y-3">
        {title && <h3 className="font-head text-[17px] font-bold">{title}</h3>}
        {!!error && <Alert>{errorText ? errorText(error) : String(error)}</Alert>}
        <div className="grid gap-3 md:grid-cols-2">
          {fields.map((f) => {
            const v = values[f.name];
            const span = f.half ? "" : "md:col-span-2";
            const head = f.section && (
              <h4
                key={`s-${f.name}`}
                className="mt-2 border-b border-line pb-1.5 font-head text-[14px] font-bold tracking-wide text-muted uppercase first:mt-0 md:col-span-2"
              >
                {f.section}
              </h4>
            );
            const invalid = !!errors[f.name] || undefined;
            if (f.type === "checkbox")
              return [
                head,
                <div key={f.name} className={cn("flex items-end", f.half && "pb-2.5", span)}>
                  <Checkbox
                    label={`${f.label}:`}
                    checked={!!v}
                    onChange={(e) => set(f.name, e.target.checked)}
                  />
                </div>,
              ];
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
                  placeholder={f.placeholder}
                  value={String(v)}
                  aria-invalid={invalid}
                  onChange={(e) => set(f.name, e.target.value)}
                  className="w-full rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none focus:border-green aria-invalid:border-bad"
                />
              ) : (
                <Input
                  value={String(v)}
                  placeholder={f.placeholder}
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
            return [
              head,
              <div key={f.name} className={span}>
                <Field label={`${f.label}:`} error={errors[f.name]} hint={f.hint}>
                  {control}
                </Field>
              </div>,
            ];
          })}
        </div>
        {children}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" disabled={pending}>
            {submit}
          </Button>
          {extra}
        </div>
      </Box>
    </form>
  );
});

function DashedBox({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-card border border-dashed border-line bg-surface2/50 p-3.5",
        className,
      )}
    >
      {children}
    </div>
  );
}
