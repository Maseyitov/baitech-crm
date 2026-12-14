import { UserName } from "@/entities/employee";
import {
  designFileStages,
  designStageQueries,
  useUploadProjectFile,
  type DesignStageFiles,
} from "@/entities/project";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, DateText, FileSlot } from "@/shared/ui";
import { useProject } from "../model/context";

const files = [
  { field: "pdf_file", label: "PDF", accept: ".pdf,application/pdf" },
  { field: "dwg_file", label: "DWG", accept: ".dwg" },
] as const;

/**
 * Чертежи объекта по трём стадиям — Проект, Исполнительный, Заключительный —
 * карточками, как на бэкенде. Стадия заводится сама при первой загрузке файла.
 */
export function DesignStages() {
  const p = useProject();
  const canEdit = usePermission("design.edit");
  const { data, error } = designStageQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const create = designStageQueries.useCreate();
  const upload = useUploadProjectFile("design-stages");

  if (error) return <Alert>{getErrorMessage(error)}</Alert>;
  const byStage = new Map(data?.results.map((d) => [d.stage, d]));

  const put = async (
    stage: string,
    rec: DesignStageFiles | undefined,
    field: string,
    file: File,
  ) => {
    const id = rec?.id ?? (await create.mutateAsync({ project: p.id, stage } as never)).id;
    await upload.mutateAsync({ id, field, file });
  };

  return (
    <>
      <div className="grid gap-3.5 md:grid-cols-3">
        {designFileStages.map((s, n) => {
          const rec = byStage.get(s.code);
          return (
            <div
              key={s.code}
              className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 shadow-card"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-7 flex-none place-items-center rounded-full bg-surface2 text-[13px] font-bold text-navy">
                  {n + 1}
                </span>
                <h3 className="font-head text-lg font-bold text-navy">{s.label}</h3>
              </div>
              <div className="space-y-2">
                {files.map((f) => (
                  <FileSlot
                    key={f.field}
                    label={f.label}
                    url={rec?.[f.field]}
                    accept={f.accept}
                    onUpload={canEdit ? (file) => put(s.code, rec, f.field, file) : undefined}
                  />
                ))}
              </div>
              {rec && (
                <p className="mt-auto text-[12.5px] text-muted">
                  Обновлено <DateText value={rec.updated_at} time />
                  {rec.updated_by && (
                    <>
                      {" "}
                      · <UserName id={rec.updated_by} />
                    </>
                  )}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-[12.5px] text-muted">
        Просмотр работает для PDF. DWG браузер показать не может: его скачивают и открывают в
        AutoCAD или другой программе. Поэтому к каждой стадии загружайте и PDF-версию чертежа.
      </p>
    </>
  );
}
