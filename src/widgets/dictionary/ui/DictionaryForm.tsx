import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle } from "lucide-react";
import { applyServerErrors } from "@/shared/api";
import { Button, Field, Input } from "@/shared/ui";
import type { DictionaryField } from "../model/types";

const MONEY = /^\d{1,13}([.,]\d{1,2})?$/;

const buildSchema = (fields: DictionaryField[]) =>
  z.object(
    Object.fromEntries(
      fields.map((f) => {
        let s = z.string().trim();
        if (f.required) s = s.min(1, `Заполните поле «${f.label}»`);
        if (f.type === "money")
          s = s.refine(
            (v) => v === "" || MONEY.test(v.replace(/\s/g, "")),
            "Число, например 12500 или 12500.50",
          );
        return [f.name, s];
      }),
    ),
  );

type Values = Record<string, string>;

interface Props {
  fields: DictionaryField[];
  initial?: Values;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: Values, setServerErrors: (e: unknown) => string | null) => void;
  onCancel: () => void;
}

export function DictionaryForm({
  fields,
  initial,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
}: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(buildSchema(fields)),
    defaultValues: initial ?? Object.fromEntries(fields.map((f) => [f.name, ""])),
  });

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
      className="space-y-4"
    >
      {fields.map((f, i) => (
        <Field key={f.name} label={f.label} error={errors[f.name]?.message} hint={f.hint}>
          {f.type === "textarea" ? (
            <textarea
              rows={4}
              aria-invalid={!!errors[f.name]}
              className="w-full resize-y rounded-ctl border border-field bg-white px-2.5 py-2 text-[15px] outline-none focus:border-green focus:ring-3 focus:ring-green/15 aria-invalid:border-bad"
              {...register(f.name)}
            />
          ) : (
            <Input
              autoFocus={i === 0}
              inputMode={f.type === "money" ? "decimal" : undefined}
              placeholder={f.placeholder}
              aria-invalid={!!errors[f.name]}
              {...register(f.name)}
            />
          )}
        </Field>
      ))}
      <div className="flex justify-end gap-2 pt-1">
        <Button onClick={onCancel}>Отмена</Button>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending && <LoaderCircle size={16} className="animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
