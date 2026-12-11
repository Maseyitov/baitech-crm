import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { applyServerErrors } from "@/shared/api";
import { Button, Field, Input } from "@/shared/ui";
import { sessionApi } from "@/entities/session";
import { passwordSchema, type PasswordValues } from "../model/schema";

export function PasswordForm() {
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
        <Input
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.old_password}
          {...register("old_password")}
        />
      </Field>
      <Field label="Новый пароль" error={errors.new_password?.message}>
        <Input
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.new_password}
          {...register("new_password")}
        />
      </Field>
      <Field label="Повторите новый пароль" error={errors.confirm?.message}>
        <Input
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.confirm}
          {...register("confirm")}
        />
      </Field>
      <Button type="submit" variant="primary" disabled={change.isPending}>
        {change.isPending ? "Меняем…" : "Сменить пароль"}
      </Button>
    </form>
  );
}
