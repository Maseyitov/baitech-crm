import { crudApi } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";

/** Тип системы. Чтение projects.view, изменения passport.edit. */
export interface SystemType {
  id: number;
  name: string;
  description: string;
}

export const systemTypeApi = crudApi<SystemType, Omit<SystemType, "id">>("/system-types/");
export const systemTypeQueries = crudQueries("system-types", systemTypeApi);
