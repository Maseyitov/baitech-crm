import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, crudApi } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";
import type { AcceptInput, Delivery, Purchase, Supply, SupplyItem, SupplyRequest } from "./types";

type Input<T> = Partial<Omit<T, "id" | "created_by" | "created_at" | "updated_at">>;

export const supplyQueries = crudQueries("supplies", crudApi<Supply, Input<Supply>>("/supplies/"));
export const supplyItemQueries = crudQueries(
  "supply-items",
  crudApi<SupplyItem, Input<SupplyItem>>("/supply-items/"),
);
export const supplyRequestQueries = crudQueries(
  "supply-requests",
  crudApi<SupplyRequest, Input<Omit<SupplyRequest, "approved" | "approved_by" | "cancelled">>>(
    "/supply-requests/",
  ),
);
export const purchaseQueries = crudQueries(
  "purchases",
  crudApi<Purchase, Input<Purchase>>("/purchases/"),
);
export const deliveryQueries = crudQueries(
  "deliveries",
  crudApi<Delivery, Input<Delivery>>("/deliveries/"),
);

/** Согласование и отмена заявки: каждый вызов переключает флаг. */
export const useRequestToggle = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: number; action: "approve" | "cancel" }) =>
      api.post<SupplyRequest>(`/supply-requests/${id}/${action}/`).then((r) => r.data),
    onSuccess: (r) => {
      qc.setQueryData(supplyRequestQueries.keys.item(r.id), r);
      return qc.invalidateQueries({ queryKey: supplyRequestQueries.keys.all });
    },
  });
};

/** Приёмка поставки. Пустое тело — принять всё отгруженное. */
export const useAcceptDelivery = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AcceptInput }) =>
      api.post<Delivery>(`/deliveries/${id}/accept/`, data).then((r) => r.data),
    onSuccess: (d) => {
      qc.setQueryData(deliveryQueries.keys.item(d.id), d);
      // Приёмка меняет остатки на складе.
      void qc.invalidateQueries({ queryKey: ["stock-moves"] });
      return qc.invalidateQueries({ queryKey: deliveryQueries.keys.all });
    },
  });
};
