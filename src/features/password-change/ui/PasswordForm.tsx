import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { applyServerErrors } from "@/shared/api";
import { Button, Field, PasswordInput } from "@/shared/ui";
import { sessionApi } from "@/entities/session";
import { passwordSchema, type PasswordValues } from "../model/schema";

/** Подсказки к новому паролю — те же правила, что проверяет сервер. */
const RULES = [
  "Не похож на ваше имя, email или телефон.",
  "Не короче 10 символов.",
  "Не слишком простой и не из списка распространённых.",
  "Не только из цифр.",
];

export function PasswordForm({ onDone, onCancel }: { onDone?: () => void; onCancel?: () => void }) {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema) });

  const change = useMutation({
    mutationFn: sessionApi.changePassword,
    onSuccess: () => {
      reset();
      toast.success("Пароль изменён");
      onDone?.();
    },
    onError: (error) => {
      const message = applyServerErrors(error, setError, ["old_password", "new_password"]);
      if (message) toast.error(message);
    },
  });

  return (
    <form
      onSubmit={handleSubmit(({ old_password, new_password }) =>
        change.mutate({ old_password, new_password }),
      )}
      className="space-y-4"
      noValidate
    >
      <Field label="Текущий пароль" error={errors.old_password?.message}>
        <PasswordInput
          autoComplete="current-password"
          aria-invalid={!!errors.old_password}
          {...register("old_password")}
        />
      </Field>
      <Field label="Новый пароль" error={errors.new_password?.message}>
        <ul className="mb-1.5 list-disc space-y-0.5 pl-4 text-[12.5px] text-muted">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <PasswordInput
          autoComplete="new-password"
          aria-invalid={!!errors.new_password}
          {...register("new_password")}
        />
      </Field>
      <Field label="Повторите новый пароль" error={errors.confirm?.message}>
        <PasswordInput
          autoComplete="new-password"
          aria-invalid={!!errors.confirm}
          {...register("confirm")}
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary" disabled={change.isPending}>
          {change.isPending ? "Меняем…" : "Сменить пароль"}
        </Button>
        {onCancel && <Button onClick={onCancel}>Отмена</Button>}
      </div>
    </form>
  );
}
