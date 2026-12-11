import { usePermission } from "@/entities/session";
import { useEmployees } from "./queries";

/**
 * Справочник «id → ФИО» для подписей и выпадающих списков.
 * Без права employees.view список не грузится — показываем номер.
 */
export function useEmployeeDirectory() {
  const canView = usePermission("employees.view");
  const { data } = useEmployees({ page_size: 500, ordering: "full_name" }, { enabled: canView });
  const list = data?.results ?? [];
  const names = new Map(list.map((e) => [e.id, e.full_name]));
  return { canView, list, nameOf: (id: number | null | undefined) => (id ? names.get(id) : "") };
}

/** Сотрудники для фильтров списков; без доступа — undefined (фильтр скрыт). */
export function useEmployeeOptions() {
  const { canView, list } = useEmployeeDirectory();
  return canView ? list.map((e) => ({ code: String(e.id), label: e.full_name })) : undefined;
}
