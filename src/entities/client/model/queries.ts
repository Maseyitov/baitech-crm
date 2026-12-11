import { useQuery } from "@tanstack/react-query";
import { clientApi } from "../api/clientApi";

export const clientKeys = {
  all: ["clients"] as const,
  list: (params?: object) => [...clientKeys.all, "list", params] as const,
  detail: (id: string) => [...clientKeys.all, "detail", id] as const,
};

export const useClients = (params?: { search?: string; status?: string }) =>
  useQuery({
    queryKey: clientKeys.list(params),
    queryFn: () => clientApi.getAll(params),
  });

export const useClient = (id: string) =>
  useQuery({
    queryKey: clientKeys.detail(id),
    queryFn: () => clientApi.getById(id),
  });
