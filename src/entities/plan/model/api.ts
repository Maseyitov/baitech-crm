import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, crudApi } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";
import type { CheckInput, PlanEvent, PlanItem, SubmitInput, TrialCheck, TrialPhoto } from "./types";

type ReadOnly = Record<string, never>;

/** target — обязателен при создании (в ответе его нет). */
export type PlanItemInput = Partial<
  Omit<
    PlanItem,
    | "id"
    | "executor"
    | "can_submit"
    | "status"
    | "claimed"
    | "checked"
    | "closed"
    | "status_changed_at"
    | "created_at"
    | "updated_at"
    | "created_by"
  > & { target: string }
>;

export const planItemQueries = crudQueries(
  "plan-items",
  crudApi<PlanItem, PlanItemInput>("/plan-items/"),
);
// Отметки и проверки появляются после действий с работой — общий ключ, чтобы обновлялись вместе.
export const planEventQueries = crudQueries(
  "plan-items:events",
  crudApi<PlanEvent, ReadOnly>("/plan-events/"),
);
export const trialCheckQueries = crudQueries(
  "plan-items:checks",
  crudApi<TrialCheck, ReadOnly>("/trial-checks/"),
);
export const trialPhotoQueries = crudQueries(
  "plan-items:photos",
  crudApi<TrialPhoto, ReadOnly>("/trial-photos/"),
);

const useAfterAction = () => {
  const qc = useQueryClient();
  return (item: PlanItem) => {
    qc.setQueryData(planItemQueries.keys.item(item.id), item);
    for (const key of ["plan-items", "plan-items:events", "plan-items:checks", "plan-items:photos"])
      void qc.invalidateQueries({ queryKey: [key] });
  };
};

/** Исполнитель отмечает работу выполненной (todo/rework → review). */
export const useSubmitPlanItem = () => {
  const done = useAfterAction();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: SubmitInput }) =>
      api.post<PlanItem>(`/plan-items/${id}/submit/`, data).then((r) => r.data),
    onSuccess: done,
  });
};

/** Проверяющий принимает или возвращает работу. Фото — multipart, поле photos повторяется. */
export const useCheckPlanItem = () => {
  const done = useAfterAction();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CheckInput }) => {
      const form = new FormData();
      form.append("result", data.result);
      if (data.qty) form.append("qty", data.qty);
      if (data.comment) form.append("comment", data.comment);
      for (const p of data.photos ?? []) form.append("photos", p);
      return api.post<PlanItem>(`/plan-items/${id}/check/`, form).then((r) => r.data);
    },
    onSuccess: done,
  });
};
