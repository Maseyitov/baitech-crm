import { useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { productQueries } from "@/entities/product";
import { usePermission } from "@/entities/session";
import { api, getErrorMessage, statusOf } from "@/shared/api";
import { Alert, Button, Card, Empty, Field, FilePick, HeadCard } from "@/shared/ui";

type Line = [number, string] | { row?: number; line?: number; message?: string; error?: string };
interface ImportResult {
  applied?: boolean;
  created?: number;
  updated?: number;
  unchanged?: number;
  groups?: number;
  prices_set?: number;
  errors?: Line[];
  warnings?: Line[];
}

const lineText = (l: Line) =>
  Array.isArray(l)
    ? `строка ${l[0]}: ${l[1]}`
    : `строка ${l.row ?? l.line ?? "?"}: ${l.message ?? l.error ?? ""}`;

/** Импорт товаров из Excel: сначала «Проверить» (ничего не пишет), потом «Импортировать». */
export function ImportPage() {
  const canManage = usePermission("products.manage");
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState<"check" | "apply" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ name: string; r: ImportResult; apply: boolean } | null>(
    null,
  );

  if (!canManage)
    return (
      <Card>
        <Empty title="Нет прав на изменение каталога" />
      </Card>
    );

  const run = async (mode: "check" | "apply") => {
    if (!file) return setError("Выберите файл Excel.");
    if (!/\.xlsx?$/i.test(file.name)) return setError("Нужен файл .xls или .xlsx.");
    const form = new FormData();
    form.append("file", file);
    form.append("mode", mode);
    setBusy(mode);
    setError(null);
    try {
      const { data } = await api.post<ImportResult>("/products/import/", form);
      setResult({ name: file.name, r: data ?? {}, apply: mode === "apply" });
      if (mode === "apply") void qc.invalidateQueries({ queryKey: productQueries.keys.all });
    } catch (e) {
      setResult(null);
      setError(
        statusOf(e) === 404
          ? "Сервер пока не принимает импорт: на бэкенде нет API /products/import/."
          : getErrorMessage(e),
      );
    } finally {
      setBusy(null);
    }
  };
  const r = result?.r;
  const chips: [string, number | undefined][] = r
    ? [
        ["Новых", r.created],
        ["Обновлено", r.updated],
        ["Без изменений", r.unchanged],
        ["Групп пропущено", r.groups],
        ["Ошибок", r.errors?.length ?? 0],
        ...(r.prices_set ? ([["Цен задано", r.prices_set]] as [string, number][]) : []),
      ]
    : [];

  return (
    <div className="space-y-4">
      <HeadCard
        title="Импорт товаров из Excel"
        actions={
          <Button size="sm" onClick={() => navigate("/catalog")}>
            ← К товарам
          </Button>
        }
        below={
          <p className="pt-3 text-[13.5px] text-muted">
            Колонки: <b className="text-ink">Наименование</b>, <b className="text-ink">Код</b> и/или{" "}
            <b className="text-ink">Артикул</b>, <b className="text-ink">Ед.изм</b>; необязательно{" "}
            <b className="text-ink">Цена</b> и <b className="text-ink">Валюта</b>. Товар
            определяется по коду. Повторная загрузка не создаёт дублей, а обновляет названия и
            единицы. Фото и цены не затираются, если их нет в файле. Товары, которых нет в файле, не
            удаляются.
          </p>
        }
      />
      <Card className="space-y-3">
        {error && <Alert>{error}</Alert>}
        <Field label="Файл Excel (.xls или .xlsx):">
          <FilePick
            file={file}
            onFile={(f) => {
              setFile(f);
              setError(null);
            }}
            accept=".xls,.xlsx"
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button disabled={!!busy} onClick={() => run("check")}>
            Проверить (ничего не сохранять)
          </Button>
          <Button variant="primary" disabled={!!busy} onClick={() => run("apply")}>
            Импортировать
          </Button>
        </div>
      </Card>
      {result && r && (
        <Card className="pop-in space-y-3">
          <h2 className="font-head text-[18px] font-bold">
            {result.apply ? "Готово" : "Проверка"}: {result.name}
          </h2>
          {!result.apply && (
            <p className="text-[13.5px] text-muted">
              Ничего не записано. Если всё верно, нажмите «Импортировать».
            </p>
          )}
          <div className="flex flex-wrap gap-1.5">
            {chips.map(([k, n]) => (
              <span
                key={k}
                className="rounded-full border border-line bg-surface2 px-3 py-1 text-[13px]"
              >
                {k}: <b>{n ?? 0}</b>
              </span>
            ))}
          </div>
          {!!r.errors?.length && (
            <div>
              <h3 className="font-semibold">Пропущенные строки</h3>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[14px]">
                {r.errors.slice(0, 200).map((l, i) => (
                  <li key={i}>{lineText(l)}</li>
                ))}
              </ul>
            </div>
          )}
          {!!r.warnings?.length && (
            <div>
              <h3 className="font-semibold">Предупреждения</h3>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[14px]">
                {r.warnings.slice(0, 200).map((l, i) => (
                  <li key={i}>{lineText(l)}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
