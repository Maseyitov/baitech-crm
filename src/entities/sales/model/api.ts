import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, crudApi } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";
import type { OfferAction } from "./labels";
import type { Client, Contract, EstimateLine, Lead, Offer, OfferLine } from "./types";

type Input<T> = Partial<Omit<T, "id" | "created_by" | "created_at">>;

export const clientQueries = crudQueries("clients", crudApi<Client, Input<Client>>("/clients/"));
export const leadQueries = crudQueries("leads", crudApi<Lead, Input<Lead>>("/leads/"));
export const offerQueries = crudQueries("offers", crudApi<Offer, Input<Offer>>("/offers/"));
export const offerLineQueries = crudQueries(
  "offer-lines",
  crudApi<OfferLine, Input<OfferLine>>("/offer-lines/"),
);
export const contractQueries = crudQueries(
  "contracts",
  crudApi<Contract, Input<Contract>>("/contracts/"),
);
export const estimateLineQueries = crudQueries(
  "estimate-lines",
  crudApi<EstimateLine, Input<EstimateLine>>("/estimate-lines/"),
);

/** Смена статуса, план продаж или новая версия КП. Ответ — КП после действия. */
export const useOfferAction = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
      ...extra
    }: {
      id: number;
      action: OfferAction;
      in_plan?: boolean;
    }) => api.post<Offer>(`/offers/${id}/action/`, { action, ...extra }).then((r) => r.data),
    onSuccess: (offer) => {
      qc.setQueryData(offerQueries.keys.item(offer.id), offer);
      return qc.invalidateQueries({ queryKey: offerQueries.keys.all });
    },
  });
};
