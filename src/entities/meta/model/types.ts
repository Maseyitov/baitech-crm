export interface Option<T extends string = string> {
  code: T;
  label: string;
}

export interface Meta {
  roles: Option[];
  job_roles: Option[];
  grantable_permissions: Option[];
  permissions: string[];
  currencies: Option[];
}
