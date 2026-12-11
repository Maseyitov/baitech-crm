import { api } from "@/shared/api";
import type { DashboardCounters } from "../model/types";

export const dashboardApi = {
  get: () => api.get<DashboardCounters>("/dashboard/").then((r) => r.data),
};
