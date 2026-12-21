import { api } from "./instance";
import type { ListParams, Paginated } from "./types";

export type ListQuery = ListParams & Record<string, string | number | boolean | undefined>;

/** Типовой REST-ресурс DRF: список с пагинацией, карточка, создание, PATCH, удаление. */
export function crudApi<T extends { id: number }, Input = Partial<Omit<T, "id">>>(path: string) {
  return {
    list: (params?: ListQuery) => api.get<Paginated<T>>(path, { params }).then((r) => r.data),
    get: (id: number) => api.get<T>(`${path}${id}/`).then((r) => r.data),
    create: (data: Input) => api.post<T>(path, data).then((r) => r.data),
    update: (id: number, data: Partial<Input>) =>
      api.patch<T>(`${path}${id}/`, data).then((r) => r.data),
    remove: (id: number) => api.delete<void>(`${path}${id}/`).then(() => undefined),
  };
}

export type CrudApi<T extends { id: number }, Input> = ReturnType<typeof crudApi<T, Input>>;
