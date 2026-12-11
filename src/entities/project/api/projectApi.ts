import { api } from "@/shared/api";
import type { ProjectSummary } from "../model/types";

export const projectApi = {
  summary: (id: number) => api.get<ProjectSummary>(`/projects/${id}/summary/`).then((r) => r.data),
};
