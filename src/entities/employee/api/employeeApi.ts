import { api, crudApi } from "@/shared/api";
import type { Employee, EmployeeInput } from "../model/types";

export const employeeApi = {
  ...crudApi<Employee, EmployeeInput>("/users/"),
  /** Email и пароль через PATCH не меняются. */
  resetPassword: (id: number, new_password: string) =>
    api.post<void>(`/users/${id}/password/`, { new_password }).then(() => undefined),
  toggleActive: (id: number) =>
    api.post<Employee>(`/users/${id}/toggle-active/`).then((r) => r.data),
};
