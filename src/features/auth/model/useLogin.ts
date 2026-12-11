import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setTokens } from "@/shared/api";
import { sessionApi, sessionKeys } from "@/entities/session";

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sessionApi.login,
    onSuccess: ({ access, refresh, user }) => {
      queryClient.setQueryData(sessionKeys.me, user);
      setTokens({ access, refresh });
    },
  });
};
