import dayjs from "dayjs";
import { useMe } from "@/entities/session";
import { labelOf, useMeta } from "@/entities/meta";
import { ProfileForm } from "@/features/profile-edit";
import { PasswordForm } from "@/features/password-change";
import { Avatar, Badge, Card, CardTitle } from "@/shared/ui";

export function ProfilePage() {
  const { data: user } = useMe();
  const { data: meta } = useMeta();
  if (!user) return null;

  return (
    <div className="max-w-4xl space-y-3.5">
      <Card className="flex flex-wrap items-center gap-4">
        <Avatar name={user.full_name} className="size-14 text-lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg text-navy">{user.full_name}</h2>
          <p className="text-sm text-muted">
            {user.email} · в системе с {dayjs(user.date_joined).format("DD.MM.YYYY")}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="info">{labelOf(meta?.roles, user.role)}</Badge>
          {(user.job_titles ?? []).map((t) => (
            <Badge key={t}>{t}</Badge>
          ))}
        </div>
      </Card>
      <div className="grid gap-3.5 md:grid-cols-2">
        <Card>
          <CardTitle>Личные данные</CardTitle>
          <ProfileForm user={user} />
        </Card>
        <Card>
          <CardTitle>Пароль</CardTitle>
          <PasswordForm />
        </Card>
      </div>
    </div>
  );
}
