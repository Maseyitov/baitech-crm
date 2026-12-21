import { useState } from "react";
import { KeyRound, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { useResetEmployeePassword, type Employee } from "@/entities/employee";
import { applyServerErrors } from "@/shared/api";
import { Button, Field, Input, Modal, NewPasswordInput } from "@/shared/ui";

/** Те же правила, что проверяет бэкенд (валидаторы паролей Django). */
const RULES = [
  "Пароль не должен быть слишком похож на другую личную информацию.",
  "Пароль должен содержать как минимум 10 символов.",
  "Пароль не должен быть слишком простым и распространённым.",
  "Пароль не может состоять только из цифр.",
];

/** «Сброс пароля» сотрудника — как accounts/user_set_password.html у бэкенда. */
export function ResetPasswordButton({
  employee,
  compact,
}: {
  employee: Employee;
  /** Маленькая кнопка для строки таблицы. */
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState<string>();
  const [againError, setAgainError] = useState<string>();
  const reset = useResetEmployeePassword();

  const submit = () => {
    if (password.length < 10) return setError("Пароль должен содержать как минимум 10 символов.");
    if (/^\d+$/.test(password)) return setError("Пароль не может состоять только из цифр.");
    if (again !== password) return setAgainError("Пароли не совпадают.");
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
        size={compact ? "sm" : "md"}
        onClick={() => {
          setPassword("");
          setAgain("");
          setError(undefined);
          setAgainError(undefined);
          setOpen(true);
        }}
        title="Сбросить пароль"
      >
        <KeyRound size={compact ? 14 : 16} /> {compact ? "Пароль" : "Сбросить пароль"}
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        size="sm"
        title="Сброс пароля"
        description={`${employee.full_name} · ${employee.email}`}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Отмена</Button>
            <Button variant="primary" onClick={submit} disabled={reset.isPending}>
              {reset.isPending && <LoaderCircle size={16} className="animate-spin" />}
              Установить пароль
            </Button>
          </>
        }
      >
        <form
          className="space-y-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <ul className="list-disc space-y-0.5 pl-5 text-[13px] text-muted">
            {RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <Field label="Новый пароль" error={error}>
            <NewPasswordInput
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(undefined);
              }}
              onGenerate={(p) => {
                setPassword(p);
                setAgain(p);
                setError(undefined);
                setAgainError(undefined);
              }}
              aria-invalid={!!error}
              autoComplete="new-password"
              autoFocus
            />
          </Field>
          <Field label="Подтверждение нового пароля" error={againError}>
            <Input
              type="password"
              value={again}
              onChange={(e) => {
                setAgain(e.target.value);
                setAgainError(undefined);
              }}
              aria-invalid={!!againError}
              autoComplete="new-password"
              placeholder="Введите пароль ещё раз"
            />
          </Field>
          <button type="submit" hidden />
        </form>
      </Modal>
    </>
  );
}
