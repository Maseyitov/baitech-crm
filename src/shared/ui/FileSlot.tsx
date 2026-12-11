import { useState } from "react";
import { Download, ExternalLink, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { downloadFile, getErrorMessage, openFile } from "@/shared/api";
import { Button } from "./Button";
import { UploadButton } from "./UploadButton";

const MAX_MB = 25;

/**
 * Файл записи: открыть, скачать, загрузить или заменить.
 * onUpload — загрузка (PATCH multipart); без него кнопки загрузки нет.
 */
export function FileSlot({
  label,
  url,
  accept,
  onUpload,
}: {
  label?: string;
  url: string | null | undefined;
  accept?: string;
  onUpload?: (file: File) => Promise<unknown>;
}) {
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const run = (fn: () => Promise<unknown>) => {
    setBusy(true);
    fn()
      .catch((e) => toast.error(getErrorMessage(e)))
      .finally(() => setBusy(false));
  };
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-ctl border border-line bg-surface2/60 p-3">
      <span className="mr-auto text-sm">
        {label && <span className="font-medium">{label}: </span>}
        {url ? (
          label ? (
            "файл приложен"
          ) : (
            "Файл приложен"
          )
        ) : (
          <span className="text-muted">{label ? "файл не приложен" : "Файл не приложен"}</span>
        )}
      </span>
      {url && (
        <>
          <Button size="sm" disabled={busy} onClick={() => run(() => openFile(url))}>
            <ExternalLink size={15} /> Открыть
          </Button>
          <Button size="sm" disabled={busy} onClick={() => run(() => downloadFile(url))}>
            <Download size={15} /> Скачать
          </Button>
        </>
      )}
      {onUpload && (
        <UploadButton
          accept={accept}
          disabled={uploading}
          onFile={(f) => {
            if (f.size > MAX_MB * 1024 * 1024) return toast.error(`Файл больше ${MAX_MB} МБ`);
            setUploading(true);
            onUpload(f)
              .then(() => toast.success("Файл загружен"))
              .catch((e) => toast.error(getErrorMessage(e)))
              .finally(() => setUploading(false));
          }}
        >
          {uploading && <LoaderCircle size={15} className="animate-spin" />}
          {url ? "Заменить файл" : "Загрузить файл"}
        </UploadButton>
      )}
    </div>
  );
}
