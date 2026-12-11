import { useQuery } from "@tanstack/react-query";
import { usePermission } from "@/entities/session";
import { financeApi } from "../api/financeApi";

export const financeKeys = {
  projectSummary: (id: number) => ["finance", "projects", id, "summary"] as const,
};

export const useProjectFinanceSummary = (id: number) => {
  const canBudget = usePermission("fin.budget");
  const canProfit = usePermission("fin.profit");
  return useQuery({
    queryKey: financeKeys.projectSummary(id),
    queryFn: () => financeApi.projectSummary(id),
    enabled: canBudget || canProfit,
  });
};
