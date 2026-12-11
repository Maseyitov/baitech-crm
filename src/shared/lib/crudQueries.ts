import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CrudApi, ListQuery } from "@/shared/api";

/** Хуки React Query для типового ресурса. После изменений список обновляется сам. */
export function crudQueries<T extends { id: number }, Input>(
  key: string,
  resource: CrudApi<T, Input>,
) {
  const keys = {
    all: [key] as const,
    list: (params?: ListQuery) => [key, "list", params ?? {}] as const,
    item: (id: number) => [key, "item", id] as const,
  };

  const useInvalidate = () => {
    const qc = useQueryClient();
    return () => qc.invalidateQueries({ queryKey: keys.all });
  };

  return {
    keys,
    useList: (params?: ListQuery, options?: { enabled?: boolean }) =>
      useQuery({
        queryKey: keys.list(params),
        queryFn: () => resource.list(params),
        placeholderData: keepPreviousData,
        enabled: options?.enabled,
      }),
    useItem: (id: number | undefined) =>
      useQuery({ queryKey: keys.item(id ?? 0), queryFn: () => resource.get(id!), enabled: !!id }),
    useCreate: () => {
      const invalidate = useInvalidate();
      return useMutation({ mutationFn: resource.create, onSuccess: invalidate });
    },
    useUpdate: () => {
      const invalidate = useInvalidate();
      const qc = useQueryClient();
      return useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<Input> }) =>
          resource.update(id, data),
        onSuccess: (item) => {
          qc.setQueryData(keys.item(item.id), item);
          return invalidate();
        },
      });
    },
    useRemove: () => {
      const invalidate = useInvalidate();
      return useMutation({ mutationFn: resource.remove, onSuccess: invalidate });
    },
  };
}
