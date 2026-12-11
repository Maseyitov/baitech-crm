import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { applyServerErrors } from "@/shared/api";
import { Button, Field, Input } from "@/shared/ui";
import { loginSchema, type LoginValues } from "../model/schema";
import { useLogin } from "../model/useLogin";

export function LoginForm() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (values: LoginValues) =>
    login.mutate(values, {
      onError: (error) => {
        const status = isAxiosError(error) ? error.response?.status : undefined;
        const message =
          status === 401
            ? "Неверный email или пароль"
            : status === 429
              ? "Слишком много попыток. Подождите минуту."
              : applyServerErrors(error, setError, ["email", "password"]);
        if (message) setError("root", { message });
      },
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Field label="Email" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
      </Field>
      <Field label="Пароль" error={errors.password?.message}>
        <Input
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register("password")}
        />
      </Field>
      {errors.root && (
        <p
          role="alert"
          className="rounded-ctl border border-[#edb9b3] bg-bad-soft px-3 py-2 text-[13.5px] text-bad"
        >
          {errors.root.message}
        </p>
      )}
      <Button type="submit" variant="primary" className="w-full" disabled={login.isPending}>
        {login.isPending ? "Входим…" : "Войти"}
      </Button>
    </form>
  );
}
