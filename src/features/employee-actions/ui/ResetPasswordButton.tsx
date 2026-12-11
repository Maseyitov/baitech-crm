import { useState } from "react";
import { KeyRound, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { useResetEmployeePassword, type Employee } from "@/entities/employee";
import { applyServerErrors } from "@/shared/api";
import { Button, Field, Modal, NewPasswordInput } from "@/shared/ui";

export function ResetPasswordButton({ employee }: { employee: Employee }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const reset = useResetEmployeePassword();

  const submit = () => {
    if (password.length < 8)
      return setError(
        "Минимум 8 символов. Нажмите «Сгенерировать», чтобы получить надёжный пароль.",
      );
    reset.mutate(
      { id: employee.id, password },
      {
        onSuccess: () => {
          toast.success(
            `Новый пароль для ${employee.full_name} сохранён. Передайте его сотруднику.`,
          );
          setOpen(false);
        },
        onError: (e) => {
          const fieldErrors: Record<string, string> = {};
          const rest = applyServerErrors(e, (k, v) => (fieldErrors[k] = v.message ?? ""), [
            "new_password",
          ]);
          setError(fieldErrors.new_password ?? rest ?? undefined);
        },
      },
    );
  };

  return (
    <>
      <Button
        onClick={() => {
          setPassword("");
          setError(undefined);
          setOpen(true);
        }}
      >
        <KeyRound size={16} /> Сбросить пароль
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        size="sm"
        title="Новый пароль"
        description={`Для ${employee.full_name}. Старые сеансы сотрудника продолжат работать до истечения токена (до 7 дней).`}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Отмена</Button>
            <Button variant="primary" onClick={submit} disabled={reset.isPending}>
              {reset.isPending && <LoaderCircle size={16} className="animate-spin" />}
              Сохранить пароль
            </Button>
          </>
        }
      >
        <Field label="Новый пароль" error={error}>
          <NewPasswordInput
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(undefined);
            }}
            onGenerate={(p) => {
              setPassword(p);
              setError(undefined);
            }}
            aria-invalid={!!error}
            autoFocus
          />
        </Field>
      </Modal>
    </>
  );
}
