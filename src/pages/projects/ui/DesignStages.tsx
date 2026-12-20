import { useRef } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Download, Eye, Plus } from "lucide-react";
import {
  designFileStages,
  designStageQueries,
  useUploadProjectFile,
  type DesignStageFiles,
} from "@/entities/project";
import { usePermission } from "@/entities/session";
import { downloadFile, getErrorMessage, openFile } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Button, DateText } from "@/shared/ui";
import { useProject } from "../model/context";
import { bkBtn } from "../model/bk";
import { AddTop, Hint } from "./bk";

const fileError = (e: unknown) => toast.error(getErrorMessage(e, "Не удалось получить файл"));

const groups = [
  { field: "pdf_file", label: "PDF" },
  { field: "dwg_file", label: "DWG" },
  { field: null, label: "Другие файлы" },
] as const;

const fileName = (url: string) => decodeURIComponent(url.split("?")[0].split("/").pop() ?? url);

function Badge({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface2 px-2 py-0.5 text-[11.5px] font-bold">
      <span className="size-1.5 rounded-full bg-muted" />
      {children}
    </span>
  );
}

/**
 * «Проектирование» как на бэкенде: три этапа карточками, в каждом группы
 * PDF / DWG / Другие файлы и «+ Добавить файл». Файл раскладывается по
 * расширению; API принимает по одному PDF и DWG на этап.
 */
export function DesignStages() {
  const p = useProject();
  const canEdit = usePermission("design.edit");
  const { data, error } = designStageQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const create = designStageQueries.useCreate();
  const upload = useUploadProjectFile("design-stages");
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  if (error) return <Alert>{getErrorMessage(error)}</Alert>;
  const byStage = new Map(data?.results.map((d) => [d.stage, d]));

  const add = async (stage: string, rec: DesignStageFiles | undefined, list: FileList) => {
    try {
      let id = rec?.id;
      for (const file of Array.from(list)) {
        const ext = file.name.split(".").pop()?.toLowerCase();
        const field = ext === "pdf" ? "pdf_file" : ext === "dwg" ? "dwg_file" : null;
        if (!field) {
          toast.error(`${file.name}: сервер принимает только PDF и DWG`);
          continue;
        }
        id ??= (await create.mutateAsync({ project: p.id, stage } as never)).id;
        await upload.mutateAsync({ id, field, file });
      }
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <>
      {canEdit && <AddTop target={`design-${designFileStages[0]?.code}`} />}
      <Hint
        id="design"
        what="Чертежи объекта. У проекта три этапа, к каждому прикладывают файлы PDF и DWG."
        todo="В нужном разделе этапа нажмите «Добавить» и выберите файлы (можно много) или ZIP. PDF можно сразу посмотреть, DWG нужно скачать и открыть в AutoCAD. Лучше загружать обе версии."
      />
      <div className="grid gap-3.5 md:grid-cols-3">
        {designFileStages.map((s, n) => {
          const rec = byStage.get(s.code);
          return (
            <div
              key={s.code}
              id={`design-${s.code}`}
              className="flex flex-col rounded-card border border-line bg-surface p-4 shadow-card"
            >
              <h2 className="flex items-center gap-2.5 font-head text-[18px] font-bold">
                <span className="grid size-6 flex-none place-items-center rounded-md bg-surface2 text-[12.5px] font-bold">
                  {n + 1}
                </span>
                {s.label}
              </h2>
              {groups.map((g) => {
                const url = g.field ? rec?.[g.field] : null;
                return (
                  <div key={g.label} className="mt-3.5 border-t border-dashed border-line pt-3">
                    <div className="flex items-center gap-2.5">
                      <Badge>{g.label}</Badge>
                      <span className="text-[13px] text-muted">{url ? "1" : "нет файлов"}</span>
                    </div>
                    {url && (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">
                          {fileName(url)}
                        </span>
                        {g.field === "pdf_file" && (
                          <Button
                            variant="primary"
                            className={bkBtn}
                            onClick={() => openFile(url).catch(fileError)}
                          >
                            <Eye size={14} /> Просмотр
                          </Button>
                        )}
                        <Button
                          className={bkBtn}
                          onClick={() => downloadFile(url).catch(fileError)}
                        >
                          <Download size={14} /> Скачать
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
              {canEdit && (
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-dashed border-line pt-3.5">
                  <input
                    ref={(el) => {
                      inputs.current[s.code] = el;
                    }}
                    type="file"
                    multiple
                    hidden
                    accept=".pdf,.dwg,.dxf,.zip,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.csv"
                    onChange={(e) => {
                      if (e.target.files?.length) void add(s.code, rec, e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <Button
                    variant="primary"
                    disabled={upload.isPending || create.isPending}
                    onClick={() => inputs.current[s.code]?.click()}
                  >
                    <Plus size={16} /> Добавить файл
                  </Button>
                  <span className="text-[13px] text-muted">
                    Файлов можно добавлять сколько угодно. ZIP распакуется: PDF встанет к PDF, DWG к
                    DWG, остальное в «Другие файлы».
                  </span>
                </div>
              )}
              {rec && (
                <p className="mt-2 text-[13px] text-muted">
                  Обновлено <DateText value={rec.updated_at} time />
                </p>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-[13px] text-muted">
        Просмотр работает для PDF. DWG браузер показать не может: его скачивают и открывают в
        AutoCAD или другой программе. Поэтому к каждому этапу загружайте ещё и PDF-версию чертежа.
      </p>
      <p>
        <Link to="/projects" className="text-accent-line hover:underline">
          ← К списку проектов
        </Link>
      </p>
    </>
  );
}
