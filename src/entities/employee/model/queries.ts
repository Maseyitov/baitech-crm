import { useMutation, useQueryClient } from "@tanstack/react-query";
import { crudQueries } from "@/shared/lib/crudQueries";
import { employeeApi } from "../api/employeeApi";

const base = crudQueries("employees", employeeApi);

export const employeeKeys = base.keys;
export const useEmployees = base.useList;
export const useEmployee = base.useItem;
export const useCreateEmployee = base.useCreate;
export const useUpdateEmployee = base.useUpdate;

export const useResetEmployeePassword = () =>
  useMutation({
    mutationFn: ({ id, password }: { id: number; password: string }) =>
      employeeApi.resetPassword(id, password),
  });

export const useToggleEmployeeActive = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: employeeApi.toggleActive,
    onSuccess: (item) => {
      qc.setQueryData(employeeKeys.item(item.id), item);
      return qc.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
};
