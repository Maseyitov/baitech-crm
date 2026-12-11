import { useQuery } from "@tanstack/react-query";
import { useStore } from "zustand";
import { tokenStore } from "@/shared/api";
import { sessionApi } from "../api/sessionApi";

export const sessionKeys = { me: ["me"] as const };

export const useIsAuthenticated = () => useStore(tokenStore, (s) => !!s.access);

export const useMe = () => {
  const isAuthenticated = useIsAuthenticated();
  return useQuery({
    queryKey: sessionKeys.me,
    queryFn: sessionApi.me,
    enabled: isAuthenticated,
    staleTime: 5 * 60_000,
  });
};
