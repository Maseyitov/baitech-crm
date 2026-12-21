import { api } from "@/shared/api";

export interface SearchResults {
  projects: { id: number; name: string; code: string; customer: string }[];
  products: { id: number; name: string; sku: string }[];
  /** Схема клиентов в Swagger пока не описана. */
  clients: { id: number; name?: string; full_name?: string; company?: string; phone?: string }[];
}

export const searchApi = {
  search: (q: string) => api.get<SearchResults>("/search/", { params: { q } }).then((r) => r.data),
};
