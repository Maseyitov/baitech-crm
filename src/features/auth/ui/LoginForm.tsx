import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { applyServerErrors, statusOf } from "@/shared/api";
import { Alert, Button, Field, Input, PasswordInput } from "@/shared/ui";
import { loginSchema, type LoginValues } from "../model/schema";
import { useLogin } from "../model/useLogin";

const LAST_EMAIL = "last-login-email";

export function LoginForm() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: localStorage.getItem(LAST_EMAIL) ?? "", password: "" },
  });

  const onSubmit = (values: LoginValues) => {
    clearErrors("root");
    login.mutate(values, {
      onSuccess: () => localStorage.setItem(LAST_EMAIL, values.email),
      onError: (error) => {
        const status = statusOf(error);
        if (status === 401) {
          setError("root", {
            type: "auth",
            message:
              "Неверный email или пароль. Проверьте раскладку клавиатуры и Caps Lock. Если учётную запись отключили, обратитесь к руководителю.",
          });
          return;
        }
        const message = applyServerErrors(error, setError, ["email", "password"]);
        if (message)
          setError("root", { type: status && status >= 500 ? "server" : "other", message });
      },
    });
  };

  const rootTitle =
    errors.root?.type === "auth"
      ? "Не удалось войти"
      : errors.root?.type === "server"
        ? "Сервер недоступен"
        : undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {errors.root && <Alert title={rootTitle}>{errors.root.message}</Alert>}
      <Field label="Email" error={errors.email?.message}>
        <Input
          type="email"
          inputMode="email"
          autoComplete="username"
          autoFocus={!localStorage.getItem(LAST_EMAIL)}
          placeholder="name@baitech.kg"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
      </Field>
      <Field label="Пароль" error={errors.password?.message}>
        <PasswordInput
          autoComplete="current-password"
          autoFocus={!!localStorage.getItem(LAST_EMAIL)}
          aria-invalid={!!errors.password}
          {...register("password")}
        />
      </Field>
      <Button type="submit" variant="primary" className="w-full" disabled={login.isPending}>
        {login.isPending && <LoaderCircle size={16} className="animate-spin" />}
        {login.isPending ? "Входим…" : "Войти"}
      </Button>
      <p className="text-center text-[13px] text-muted">
        Забыли пароль? Обратитесь к руководителю — он задаст новый.
      </p>
    </form>
  );
}
