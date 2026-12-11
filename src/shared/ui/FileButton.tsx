import { useState, type ReactNode } from "react";
import { Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { downloadFile, getErrorMessage, openFile } from "@/shared/api";
import { Button } from "./Button";

/** Кнопка для поля-файла: скачать или открыть в браузере (PDF). */
export function FileButton({
  url,
  inline = false,
  children,
}: {
  url: string;
  inline?: boolean;
  children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await (inline ? openFile(url) : downloadFile(url));
    } catch (e) {
      toast.error(getErrorMessage(e, "Не удалось получить файл"));
    } finally {
      setBusy(false);
    }
  };
  const Icon = inline ? ExternalLink : Download;
  return (
    <Button size="sm" onClick={run} disabled={busy}>
      <Icon size={15} /> {children ?? (inline ? "Открыть" : "Скачать")}
    </Button>
  );
}
