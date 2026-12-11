import dayjs from "dayjs";
import { useMe } from "@/entities/session";
import { labelOf, useMeta } from "@/entities/meta";
import { ProfileForm } from "@/features/profile-edit";
import { PasswordForm } from "@/features/password-change";

export function ProfilePage() {
  const { data: user } = useMe();
  const { data: meta } = useMeta();
  if (!user) return null;

  const position = [labelOf(meta?.roles, user.role), ...user.job_titles].filter(Boolean).join(", ");

  return (
    <section className="max-w-3xl space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{user.full_name}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {position} · {user.email} · в системе с {dayjs(user.date_joined).format("DD.MM.YYYY")}
        </p>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 font-semibold">Личные данные</h2>
          <ProfileForm user={user} />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 font-semibold">Пароль</h2>
          <PasswordForm />
        </div>
      </div>
    </section>
  );
}
