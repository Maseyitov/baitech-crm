import { api } from "@/shared/api";
import type { ProjectFinanceSummary } from "../model/types";

export const financeApi = {
  projectSummary: (id: number) =>
    api.get<ProjectFinanceSummary>(`/finance/projects/${id}/summary/`).then((r) => r.data),
};
