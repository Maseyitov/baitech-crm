import type { Role } from "@/entities/session";

export interface Employee {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  role: Role;
  employee_type: number | null;
  employee_type_name: string | null;
  job_roles: string[] | null;
  job_titles: string[];
  can_manage_teams: boolean;
  is_active: boolean;
  date_joined: string;
  /** В примере ответа Swagger поля нет; если бэкенд начнёт отдавать — форма его подхватит. */
  extra_perms?: string[];
}

export interface EmployeeInput {
  email: string;
  full_name: string;
  phone: string;
  role: Role;
  employee_type: number | null;
  job_roles: string[];
  extra_perms: string[];
  can_manage_teams: boolean;
  password: string;
}

export const MAX_ACTIVE_FOUNDERS = 3;
