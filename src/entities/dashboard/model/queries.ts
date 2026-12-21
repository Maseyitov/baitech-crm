import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "../api/dashboardApi";

export const dashboardKeys = { all: ["dashboard"] as const };

export const useDashboard = () =>
  useQuery({ queryKey: dashboardKeys.all, queryFn: dashboardApi.get, refetchInterval: 60_000 });
