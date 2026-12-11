import { useQuery } from "@tanstack/react-query";
import { projectApi } from "../api/projectApi";

export const projectKeys = {
  all: ["projects"] as const,
  summary: (id: number) => [...projectKeys.all, id, "summary"] as const,
};

export const useProjectSummary = (id: number) =>
  useQuery({ queryKey: projectKeys.summary(id), queryFn: () => projectApi.summary(id) });
