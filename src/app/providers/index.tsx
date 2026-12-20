import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { RouterProvider } from "react-router";
import { toast, Toaster } from "sonner";
import { router } from "@/app/router";
import { getErrorMessage, statusOf, tokenStore } from "@/shared/api";

// Данные не загрузились из-за сервера или связи — говорим об этом, даже если страница
// сама ошибку не показывает (иначе пустой список выглядит как «ничего нет»).
// 401/403/404 сюда не относятся: это вход, права и удалённые записи, их показывает страница.
const queryCache = new QueryCache({
  onError: (error) => {
    const status = statusOf(error);
    if (status && status < 500) return;
    toast.error(getErrorMessage(error), {
      id: "load-failed",
      description: "Часть данных не загрузилась.",
      action: {
        label: "Повторить",
        onClick: () => queryClient.refetchQueries({ predicate: (q) => q.state.status === "error" }),
      },
    });
  },
});

const queryClient = new QueryClient({
  queryCache,
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // 403 / 404 — окончательный ответ (нет права, раздел закрыт), повторять бессмысленно.
      retry: (count, error) => {
        const status = statusOf(error);
        return count < 1 && !(status && status >= 400 && status < 500);
      },
      refetchOnWindowFocus: false,
    },
  },
});

// Сессия закончилась (выход, истёк токен, выход в другой вкладке) — забываем данные
// прежнего пользователя, чтобы следующий вход не увидел их из кэша.
tokenStore.subscribe((s, prev) => {
  if (prev.access && !s.access) queryClient.clear();
});

export function Providers() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
      <ReactQueryDevtools buttonPosition="bottom-left" />
    </QueryClientProvider>
  );
}
