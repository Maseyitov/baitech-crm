import { usePermission } from "@/entities/session";
import { useUploadFile } from "@/entities/site";
import { FileSlot } from "@/shared/ui";

/** Файл документа или ПТО: открыть, скачать, загрузить или заменить. */
export function FileBlock({
  resource,
  id,
  file,
  editPerm,
  onUploaded,
}: {
  resource: "documents" | "pto-items";
  id: number;
  file: string | null;
  editPerm: string;
  onUploaded: (file: string | null) => void;
}) {
  const canEdit = usePermission(editPerm);
  const upload = useUploadFile(resource);
  return (
    <div className="mb-4">
      <FileSlot
        url={file}
        onUpload={
          canEdit
            ? (f) => upload.mutateAsync({ id, file: f }).then((d) => onUploaded(d.file))
            : undefined
        }
      />
    </div>
  );
}
