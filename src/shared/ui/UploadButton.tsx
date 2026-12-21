import { useRef, type ReactNode } from "react";
import { Button } from "./Button";

/** Кнопка выбора файла. */
export function UploadButton({
  accept,
  onFile,
  disabled,
  children,
}: {
  accept?: string;
  onFile: (file: File) => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onFile(file);
        }}
      />
      <Button size="sm" disabled={disabled} onClick={() => ref.current?.click()}>
        {children}
      </Button>
    </>
  );
}
