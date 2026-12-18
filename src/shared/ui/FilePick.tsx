import { useId, useRef } from "react";

/** Поле файла как у бэкенда: пунктирная рамка, «Выберите файл» и имя выбранного. */
export function FilePick({
  file,
  onFile,
  accept,
}: {
  file: File | null;
  onFile: (f: File | null) => void;
  accept?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const id = useId();
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-ctl border border-dashed border-field bg-field-bg p-1.5">
      <input
        ref={ref}
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => onFile(e.target.files?.[0] ?? null)}
      />
      <label
        htmlFor={id}
        className="inline-flex min-h-9 cursor-pointer items-center rounded-ctl bg-green px-3.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-green-dark"
      >
        Выберите файл
      </label>
      <span className="min-w-0 flex-1 truncate text-[14px] text-muted">
        {file ? file.name : "Файл не выбран"}
      </span>
      {file && (
        <button
          type="button"
          onClick={() => {
            onFile(null);
            if (ref.current) ref.current.value = "";
          }}
          className="px-2 text-[13px] text-muted hover:text-bad"
        >
          Убрать
        </button>
      )}
    </div>
  );
}
