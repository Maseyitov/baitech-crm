export type Role = "founder" | "accountant" | "employee";

export interface User {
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
  extra_perms: string[];
  permissions: string[];
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
}
