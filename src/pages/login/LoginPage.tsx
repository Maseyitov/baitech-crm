import { LoginForm } from "@/features/auth";

export function LoginPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="text-xl font-semibold">Вход в BaiTech CRM</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">Используйте рабочий email</p>
        <LoginForm />
      </div>
    </div>
  );
}
