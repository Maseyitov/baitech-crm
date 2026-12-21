import { useState } from "react";
import { Link } from "react-router";
import dayjs from "dayjs";
import {
  AlarmClock,
  Building2,
  KeyRound,
  ListChecks,
  LogOut,
  Mail,
  MessagesSquare,
  Pencil,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { useDashboard } from "@/entities/dashboard";
import { hasPermission, useMe } from "@/entities/session";
import { labelOf, useMeta } from "@/entities/meta";
import { ProfileForm } from "@/features/profile-edit";
import { PasswordForm } from "@/features/password-change";
import { useLogout } from "@/features/auth";
import { cn } from "@/shared/lib/cn";
import { Avatar, Badge, Button, ConfirmDialog, Modal } from "@/shared/ui";
import { Block, MyAccess, MyProjects, MyTasks } from "./ui/Blocks";
import { Prefs } from "./ui/Prefs";

/** Счётчик: подпись, число и иконка; ведёт в нужный раздел. */
function Stat({
  label,
  value,
  icon: Icon,
  to,
  bad,
}: {
  label: string;
  value: number | undefined;
  icon: LucideIcon;
  to: string;
  bad?: boolean;
}) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-3.5 shadow-card transition hover:-translate-y-0.5 hover:border-green"
    >
      <span className="min-w-0">
        <span className="block truncate text-[13px] text-muted">{label}</span>
        <b
          className={cn(
            "font-head text-[26px] leading-tight",
            bad && value ? "text-bad" : "text-ink",
          )}
        >
          {value ?? "—"}
        </b>
      </span>
      <span className="grid size-10 flex-none place-items-center rounded-xl bg-accent-soft text-navy max-xl:hidden">
        <Icon size={19} />
      </span>
    </Link>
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
  const { data: c } = useDashboard();
  if (!user) return null;

  const role = meta?.roles?.length ? labelOf(meta.roles, user.role) : ROLE_RU[user.role];
  const titles = user.job_titles ?? [];

  const pv = hasPermission(user, "projects.view");
  const contacts = [user.email, user.phone].filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl space-y-3">
      <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <div className="h-20 bg-linear-to-r from-[#0e2e5b] via-[#2f6fd0] to-[#1fa866] sm:h-24" />
        <div className="flex flex-col items-center gap-3 px-4 pb-4 text-center sm:flex-row sm:flex-wrap sm:items-end sm:gap-x-5 sm:px-6 sm:text-left">
          <Avatar
            name={user.full_name}
            seed={user.id}
            className="-mt-11 size-[88px] border-[5px] border-surface text-[28px] sm:-mt-12 sm:size-24 sm:self-start sm:text-[30px]"
          />
          <div className="min-w-0 flex-1 sm:min-w-[300px] sm:pt-3 sm:pb-1">
            <h1 className="font-head text-[20px] leading-tight font-bold break-words sm:text-[22px]">
              {user.full_name}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
              <Badge tone="info">{role}</Badge>
              {user.employee_type_name && <Badge>{user.employee_type_name}</Badge>}
              {titles.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
            <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] text-muted sm:justify-start">
              {contacts.length > 0 && (
                <>
                  <span className="inline-flex items-center gap-1">
                    <Mail size={13} /> {user.email}
                  </span>
                  {user.phone && (
                    <a
                      href={`tel:${user.phone.replace(/\s/g, "")}`}
                      className="inline-flex items-center gap-1 hover:text-green"
                    >
                      <Phone size={13} /> {user.phone}
                    </a>
                  )}
                </>
              )}
              <span>в системе с {dayjs(user.date_joined).format("DD.MM.YYYY")}</span>
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 sm:ml-auto sm:pb-1">
            <Button variant="primary" onClick={() => setEdit(true)}>
              <Pencil size={15} /> Изменить
            </Button>
            <Button onClick={() => setPassword(true)}>
              <KeyRound size={15} /> Пароль
            </Button>
            <Button variant="danger" onClick={() => setLeaving(true)} aria-label="Выйти">
              <LogOut size={15} /> <span className="max-sm:hidden">Выйти</span>
            </Button>
          </div>
        </div>
      </section>

      {pv && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Мои задачи" value={c?.my_open_tasks} icon={ListChecks} to="/tasks/list" />
          <Stat
            label="Просрочено"
            value={c?.my_late_tasks}
            icon={AlarmClock}
            to="/tasks/list"
            bad
          />
          <Stat
            label="Объекты в работе"
            value={c?.projects_in_work}
            icon={Building2}
            to="/projects"
          />
          <Stat
            label="Непрочитанные чаты"
            value={c?.unread_chat}
            icon={MessagesSquare}
            to="/chats"
          />
        </div>
      )}

      {pv && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <MyProjects me={user} />
          <MyTasks me={user} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1.6fr_1fr]">
        <MyAccess me={user} />
        <Block title="Язык и тема" className="max-xl:order-first">
          <Prefs />
        </Block>
      </div>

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
