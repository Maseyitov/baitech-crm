import { api } from "@/shared/api/instance";
import type { Client } from "../model/types";

export const clientApi = {
  getAll: (params?: { search?: string; status?: string }) =>
    api.get<Client[]>("/clients", { params }).then((r) => r.data),
  getById: (id: string) =>
    api.get<Client>(`/clients/${id}`).then((r) => r.data),
  create: (data: Omit<Client, "id" | "createdAt">) =>
    api.post<Client>("/clients", data).then((r) => r.data),
};
