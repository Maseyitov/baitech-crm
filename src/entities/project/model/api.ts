import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, crudApi } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";
import type {
  DesignStageFiles,
  ObjectContact,
  ObjectDocument,
  ObjectLocation,
  ObjectObstacle,
  ObjectPassport,
  ObjectSystem,
  Project,
  ProjectAccess,
  ProjectEstimate,
  ProjectMember,
} from "./types";

type ReadOnly =
  | "id"
  | "created_by"
  | "created_at"
  | "updated_at"
  | "updated_by"
  | "uploaded_at"
  | "uploaded_by"
  | "added_at"
  | "added_by"
  | "granted_at"
  | "granted_by"
  | "file"
  | "kp_file"
  | "contract_file"
  | "pdf_file"
  | "dwg_file";
type Input<T> = Partial<Omit<T, ReadOnly>>;
const crud = <T extends { id: number }>(key: string) =>
  crudQueries(key, crudApi<T, Input<T>>(`/${key}/`));

export const projectQueries = crud<Project>("projects");
export const estimateQueries = crud<ProjectEstimate>("project-estimates");
export const memberQueries = crud<ProjectMember>("project-members");
export const accessQueries = crud<ProjectAccess>("project-access");
export const designStageQueries = crud<DesignStageFiles>("design-stages");
export const passportQueries = crud<ObjectPassport>("object-passport");
export const contactQueries = crud<ObjectContact>("object-contacts");
export const objectSystemQueries = crud<ObjectSystem>("object-systems");
export const locationQueries = crud<ObjectLocation>("object-locations");
export const obstacleQueries = crud<ObjectObstacle>("object-obstacles");
export const objectDocumentQueries = crud<ObjectDocument>("object-documents");

/** Ресурсы с файлами и их файловые поля. */
export type FileResource = "projects" | "project-estimates" | "design-stages" | "object-documents";

/**
 * Файл загружается отдельным multipart-запросом PATCH в поле записи
 * (kp_file, contract_file, file, pdf_file, dwg_file). Возвращает обновлённую запись.
 */
export const useUploadProjectFile = (resource: FileResource) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, field, file }: { id: number; field: string; file: File }) => {
      const form = new FormData();
      form.append(field, file);
      return api.patch<Record<string, unknown>>(`/${resource}/${id}/`, form).then((r) => r.data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [resource] }),
  });
};
