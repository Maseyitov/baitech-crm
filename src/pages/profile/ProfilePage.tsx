import { useState, type ReactNode } from "react";
import dayjs from "dayjs";
import { KeyRound, LogOut, Mail, Pencil, Phone, ShieldCheck, UserRound } from "lucide-react";
import { useMe } from "@/entities/session";
import { labelOf, useMeta } from "@/entities/meta";
import { ProfileForm } from "@/features/profile-edit";
import { PasswordForm } from "@/features/password-change";
import { useLogout } from "@/features/auth";
import { Avatar, Badge, Button, Card, ConfirmDialog, Modal } from "@/shared/ui";

/** Плитка «подпись — значение», как .kv .item у бэкенда. */
function Tile({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-ctl border border-line bg-surface2 px-4 py-3">
      <div className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold tracking-wide text-muted uppercase">
        {icon}
        {label}
      </div>
      <div className="font-semibold break-words text-ink">{children}</div>
    </div>
  );
}

const ROLE_RU: Record<string, string> = {
  founder: "Основатель",
  accountant: "Бухгалтер",
  employee: "Сотрудник",
};

export function ProfilePage() {
  const { data: user } = useMe();
  const { data: meta } = useMeta();
  const [edit, setEdit] = useState(false);
  const [password, setPassword] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const logout = useLogout();
  if (!user) return null;

  const role = meta?.roles?.length ? labelOf(meta.roles, user.role) : ROLE_RU[user.role];
  const titles = user.job_titles ?? [];

  return (
    <div className="max-w-5xl space-y-3.5">
      <Card className="border-t-4 border-t-accent-line">
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <Avatar name={user.full_name} seed={user.id} className="size-16 text-xl" />
          <div className="min-w-0 flex-1">
            <h1 className="font-head text-[22px] leading-tight font-bold">Мой профиль</h1>
            <p className="text-sm text-muted">
              В системе с {dayjs(user.date_joined).format("DD.MM.YYYY")}
              {user.employee_type_name && ` · ${user.employee_type_name}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setEdit(true)}>
              <Pencil size={15} /> Изменить данные
            </Button>
            <Button onClick={() => setPassword(true)}>
              <KeyRound size={15} /> Сменить пароль
            </Button>
            <Button variant="danger" onClick={() => setLeaving(true)}>
              <LogOut size={15} /> Выйти
            </Button>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          <Tile icon={<UserRound size={13} />} label="ФИО">
            {user.full_name}
          </Tile>
          <Tile icon={<Mail size={13} />} label="Email">
            <span className="text-[15px]">{user.email}</span>
          </Tile>
          <Tile icon={<Phone size={13} />} label="Телефон">
            {user.phone ? (
              <a href={`tel:${user.phone.replace(/\s/g, "")}`} className="hover:text-green">
                {user.phone}
              </a>
            ) : (
              <span className="font-normal text-muted">—</span>
            )}
          </Tile>
          <Tile icon={<ShieldCheck size={13} />} label="Роль">
            <span className="flex flex-wrap gap-1.5">
              <Badge tone="info">{role}</Badge>
              {titles.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </span>
          </Tile>
        </div>
      </Card>

      <Modal open={edit} onOpenChange={setEdit} title="Изменить данные" size="sm">
        <ProfileForm user={user} onDone={() => setEdit(false)} onCancel={() => setEdit(false)} />
      </Modal>
      <Modal open={password} onOpenChange={setPassword} title="Смена пароля" size="sm">
        <PasswordForm onDone={() => setPassword(false)} onCancel={() => setPassword(false)} />
      </Modal>
      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="Выйти из системы?"
        confirmLabel="Выйти"
        danger
        onConfirm={() => {
          setLeaving(false);
          logout();
        }}
      >
        Чтобы снова войти, понадобятся email и пароль.
      </ConfirmDialog>
    </div>
  );
}
