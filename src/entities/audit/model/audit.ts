import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api, type ListQuery, type Paginated } from "@/shared/api";

export interface AuditEntry {
  id: number;
  actor: number | null;
  actor_label: string;
  action: string;
  target: number | null;
  target_label: string;
  details: unknown;
  ip: string | null;
  created_at: string;
}

/** Коды действий из схемы /audit-log/ (?action=). */
export const auditActions: Record<string, string> = {
  login: "Вход",
  login_failed: "Неудачный вход",
  user_created: "Создан пользователь",
  user_updated: "Изменён профиль",
  role_changed: "Изменена роль",
  user_deactivated: "Пользователь отключён",
  user_activated: "Пользователь включён",
  password_changed: "Пользователь сменил пароль",
  password_reset: "Пароль сброшен администратором",
  project_created: "Создан проект",
  project_updated: "Изменён проект",
  project_deleted: "Удалён проект",
  file_downloaded: "Скачан файл проекта",
  design_updated: "Изменено проектирование",
  product_created: "Создан товар",
  product_updated: "Изменён товар",
  product_deleted: "Удалён товар",
  products_imported: "Импорт товаров из Excel",
  supply_created: "Создано снабжение",
  supply_updated: "Изменено снабжение",
  supply_deleted: "Удалено снабжение",
  employee_type_created: "Создан тип сотрудника",
  employee_type_updated: "Изменён тип сотрудника",
  employee_type_deleted: "Удалён тип сотрудника",
  passport_updated: "Изменён паспорт объекта",
  passport_item: "Изменён раздел паспорта объекта",
  crew_changed: "Изменена команда",
  access_changed: "Изменён доступ к разделам проекта",
  plan_changed: "Изменён план работ",
  trial_checked: "Проведено испытание",
  member_added: "Сотрудник добавлен в проект",
  member_removed: "Сотрудник убран из проекта",
};

/** Тон бейджа: тревожные события красные, отключения жёлтые. */
export const auditTone = (raw: string | null | undefined) => {
  const action = raw ?? "";
  return action === "login_failed" || action.endsWith("_deleted")
    ? "bad"
    : action === "user_deactivated" || action === "password_reset" || action === "role_changed"
      ? "warn"
      : action.endsWith("_created") || action === "user_activated"
        ? "ok"
        : "neutral";
};

export const auditApi = {
  list: (params?: ListQuery) =>
    api.get<Paginated<AuditEntry>>("/audit-log/", { params }).then((r) => r.data),
};

export const useAuditLog = (params?: ListQuery) =>
  useQuery({
    queryKey: ["audit-log", params ?? {}],
    queryFn: () => auditApi.list(params),
    placeholderData: keepPreviousData,
  });
