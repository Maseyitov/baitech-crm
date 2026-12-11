import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useSession } from "@/entities/session";
import { Button, Input } from "@/shared/ui";
import { authApi } from "../api/authApi";
import { loginSchema, type LoginValues } from "../model/schema";

export function LoginForm() {
  const navigate = useNavigate();
  const setToken = useSession((s) => s.setToken);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ token }) => {
      setToken(token);
      navigate("/clients", { replace: true });
    },
    onError: () => toast.error("Неверный email или пароль"),
  });

  return (
    <form onSubmit={handleSubmit((v) => login.mutate(v))} className="space-y-4" noValidate>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-slate-700">Email</span>
        <Input
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        {errors.email && <span className="text-xs text-danger">{errors.email.message}</span>}
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-slate-700">Пароль</span>
        <Input
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register("password")}
        />
        {errors.password && <span className="text-xs text-danger">{errors.password.message}</span>}
      </label>
      <Button type="submit" className="w-full" disabled={login.isPending}>
        {login.isPending ? "Входим…" : "Войти"}
      </Button>
    </form>
  );
}
