import { useQueryClient } from "@tanstack/react-query";
import { clearTokens } from "@/shared/api";

export const useLogout = () => {
  const queryClient = useQueryClient();
  return () => {
    clearTokens();
    queryClient.clear();
  };
};
