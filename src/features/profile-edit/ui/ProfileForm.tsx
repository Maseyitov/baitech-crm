import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { applyServerErrors } from "@/shared/api";
import { Button, Field, Input } from "@/shared/ui";
import { sessionApi, sessionKeys, type User } from "@/entities/session";
import { profileSchema, type ProfileValues } from "../model/schema";

export function ProfileForm({
  user,
  onDone,
  onCancel,
}: {
  user: User;
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: { full_name: user.full_name, phone: user.phone },
  });

  const save = useMutation({
    mutationFn: sessionApi.updateMe,
    onSuccess: (updated) => {
      queryClient.setQueryData(sessionKeys.me, updated);
      reset({ full_name: updated.full_name, phone: updated.phone });
      toast.success("Профиль сохранён");
      onDone?.();
    },
    onError: (error) => {
      const message = applyServerErrors(error, setError, ["full_name", "phone"]);
      if (message) toast.error(message);
    },
  });

  return (
    <form onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-4" noValidate>
      <Field label="ФИО" error={errors.full_name?.message}>
        <Input autoComplete="name" aria-invalid={!!errors.full_name} {...register("full_name")} />
      </Field>
      <Field label="Телефон" error={errors.phone?.message}>
        <Input type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary" disabled={!isDirty || save.isPending}>
          {save.isPending ? "Сохраняем…" : "Сохранить"}
        </Button>
        {onCancel && <Button onClick={onCancel}>Отмена</Button>}
      </div>
    </form>
  );
}
