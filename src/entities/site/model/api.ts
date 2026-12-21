import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, crudApi } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";
import type {
  Blocker,
  DesignSection,
  InputItem,
  MaterialUse,
  MobItem,
  ProjectComment,
  ProjectDocument,
  ProjectEvent,
  ProjectStage,
  ProjectState,
  PtoItem,
  Remark,
  SystemProgress,
  Task,
} from "./types";

type Input<T> = Partial<
  Omit<T, "id" | "created_by" | "created_at" | "updated_at" | "updated_by" | "author" | "file">
>;
const crud = <T extends { id: number }>(key: string, path: string) =>
  crudQueries(key, crudApi<T, Input<T>>(path));

export const taskQueries = crud<Task>("tasks", "/tasks/");
export const stageQueries = crud<ProjectStage>("project-stages", "/project-stages/");
export const inputItemQueries = crud<InputItem>("input-items", "/input-items/");
export const mobItemQueries = crud<MobItem>("mob-items", "/mob-items/");
export const blockerQueries = crud<Blocker>("blockers", "/blockers/");
export const projectStateQueries = crud<ProjectState>("project-state", "/project-state/");
export const designQueries = crud<DesignSection>("design-sections", "/design-sections/");
export const remarkQueries = crud<Remark>("remarks", "/remarks/");
export const commentQueries = crud<ProjectComment>("comments", "/comments/");
export const eventQueries = crud<ProjectEvent>("events", "/events/");
export const documentQueries = crud<ProjectDocument>("documents", "/documents/");
export const systemProgressQueries = crud<SystemProgress>("system-progress", "/system-progress/");
export const ptoQueries = crud<PtoItem>("pto-items", "/pto-items/");
export const materialUseQueries = crud<MaterialUse>("material-use", "/material-use/");

/** Смена статуса задачи. confirmed — только с plan.edit и с result_source. */
export const useTaskStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number; status: string; result_source?: string }) =>
      api
        .post<{ status: string; result_source: string }>(`/tasks/${id}/status/`, data)
        .then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: taskQueries.keys.all }),
  });
};

/** Файл документа или ПТО загружается multipart-запросом PATCH. */
export const useUploadFile = (resource: "documents" | "pto-items") => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => {
      const form = new FormData();
      form.append("file", file);
      return api.patch<ProjectDocument | PtoItem>(`/${resource}/${id}/`, form).then((r) => r.data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [resource] }),
  });
};
