import { crudApi } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";

/** Тип сотрудника (монтажник, СММ…). Чтение employees.view, изменения employee_types.manage. */
export interface EmployeeType {
  id: number;
  name: string;
  name_key: string;
  created_at: string;
}

export const employeeTypeApi = crudApi<EmployeeType, { name: string }>("/employee-types/");
export const employeeTypeQueries = crudQueries("employee-types", employeeTypeApi);
