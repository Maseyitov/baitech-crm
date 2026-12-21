import { useState, type ReactNode } from "react";
import { usePermission } from "@/entities/session";
import { useUploadProjectFile, type FileResource } from "@/entities/project";
import { FileSlot } from "@/shared/ui";

export interface FileField {
  field: string;
  label?: string;
  accept?: string;
}

/**
 * Файлы записи (смета, документ паспорта, стадия проекта): открыть, скачать, загрузить.
 * Загрузка — PATCH multipart в поле записи, после неё показываем новую ссылку.
 */
export function FileRecord({
  resource,
  item,
  files,
  editPerm,
  children,
}: {
  resource: FileResource;
  item: { id: number } & Record<string, unknown>;
  files: FileField[];
  editPerm: string;
  children?: ReactNode;
}) {
  const canEdit = usePermission(editPerm);
  const upload = useUploadProjectFile(resource);
  const [urls, setUrls] = useState(() =>
    Object.fromEntries(files.map((f) => [f.field, item[f.field] as string | null])),
  );
  return (
    <div className="space-y-3">
      {files.map((f) => (
        <FileSlot
          key={f.field}
          label={f.label}
          url={urls[f.field]}
          accept={f.accept}
          onUpload={
            canEdit
              ? (file) =>
                  upload
                    .mutateAsync({ id: item.id, field: f.field, file })
                    .then((d) => setUrls((u) => ({ ...u, [f.field]: d[f.field] as string | null })))
              : undefined
          }
        />
      ))}
      {children}
    </div>
  );
}
