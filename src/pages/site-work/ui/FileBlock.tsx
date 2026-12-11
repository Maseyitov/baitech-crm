import { useState } from "react";
import { Download, ExternalLink, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { usePermission } from "@/entities/session";
import { useUploadFile } from "@/entities/site";
import { downloadFile, getErrorMessage, openFile } from "@/shared/api";
import { Button, UploadButton } from "@/shared/ui";

const MAX_MB = 25;

/** Файл документа: открыть, скачать, загрузить или заменить. */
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
  const [busy, setBusy] = useState(false);
  const run = (fn: () => Promise<unknown>) => {
    setBusy(true);
    fn()
      .catch((e) => toast.error(getErrorMessage(e)))
      .finally(() => setBusy(false));
  };
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-ctl border border-line bg-surface2/60 p-3">
      <span className="mr-auto text-sm">{file ? "Файл приложен" : "Файл не приложен"}</span>
      {file && (
        <>
          <Button size="sm" disabled={busy} onClick={() => run(() => openFile(file))}>
            <ExternalLink size={15} /> Открыть
          </Button>
          <Button size="sm" disabled={busy} onClick={() => run(() => downloadFile(file))}>
            <Download size={15} /> Скачать
          </Button>
        </>
      )}
      {canEdit && (
        <UploadButton
          disabled={upload.isPending}
          onFile={(f) => {
            if (f.size > MAX_MB * 1024 * 1024) return toast.error(`Файл больше ${MAX_MB} МБ`);
            upload.mutate(
              { id, file: f },
              {
                onSuccess: (d) => {
                  toast.success("Файл загружен");
                  onUploaded(d.file);
                },
                onError: (e) => toast.error(getErrorMessage(e)),
              },
            );
          }}
        >
          {upload.isPending && <LoaderCircle size={15} className="animate-spin" />}
          {file ? "Заменить файл" : "Загрузить файл"}
        </UploadButton>
      )}
    </div>
  );
}
