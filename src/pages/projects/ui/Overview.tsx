import type { ReactNode } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import dayjs from "dayjs";
import {
  ClipboardList,
  Download,
  FileText,
  ListChecks,
  Package,
  PencilRuler,
  Check,
  Users,
} from "lucide-react";
import { projectTeamQueries } from "@/entities/crew";
import { planItemQueries } from "@/entities/plan";
import {
  designStageQueries,
  estimateQueries,
  passportQueries,
  useProjectSummary,
  useUploadProjectFile,
  type Project,
} from "@/entities/project";
import { usePermission } from "@/entities/session";
import { supplyQueries } from "@/entities/supply";
import { downloadFile, getErrorMessage } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { Button, Card, CardTitle, UploadButton } from "@/shared/ui";
import { useProject } from "../model/context";
import { BkTable, Td } from "./bk";
import { ObjectGlance } from "./ObjectGlance";
import { StateBlock } from "./StateBlock";

interface Step {
  icon: ReactNode;
  title: string;
  hint: string;
  text: string;
  done: boolean;
  to: string;
}

/** Сколько записей объекта в списке (по count первой страницы). */
const useCount = (
  q: { useList: (p: Record<string, number>) => { data?: { count: number } } },
  project: number,
) => q.useList({ project, page_size: 1 }).data?.count;

/** «Ход проекта»: шесть шагов от паспорта до испытаний, следующий подсвечен. */
function ProjectSteps({ project }: { project: number }) {
  const passport = passportQueries.useList({ project, page_size: 1 }).data;
  const design = designStageQueries.useList({ project, page_size: 50 }).data;
  const lists = useCount(supplyQueries as never, project);
  const teams = useCount(projectTeamQueries as never, project);
  const plan = useCount(planItemQueries as never, project);
  const trials = useProjectSummary(project).data?.trials;
  const files = (design?.results ?? []).reduce(
    (n, s) => n + (s.pdf_file ? 1 : 0) + (s.dwg_file ? 1 : 0),
    0,
  );
  const steps: Step[] = [
    {
      icon: <FileText size={18} />,
      title: "Паспорт объекта",
      hint: "анкета объекта: заказчик, адрес, сроки",
      text: passport?.count ? "Паспорт заполнен" : "Паспорт ещё не заполнен",
      done: !!passport?.count,
      to: "passport",
    },
    {
      icon: <PencilRuler size={18} />,
      title: "Проектирование",
      hint: "чертежи в PDF и DWG",
      text: files ? `Загружено файлов: ${files}` : "Чертежи ещё не загружены",
      done: files > 0,
      to: "design",
    },
    {
      icon: <Package size={18} />,
      title: "Комплектация",
      hint: "что нужно купить на объект",
      text: `Списков закупки: ${lists ?? 0}`,
      done: !!lists,
      to: "supply",
    },
    {
      icon: <Users size={18} />,
      title: "Команды",
      hint: "кто работает на объекте",
      text: `Команд на объекте: ${teams ?? 0}`,
      done: !!teams,
      to: "team",
    },
    {
      icon: <ClipboardList size={18} />,
      title: "План работ",
      hint: "что должны сделать монтажники",
      text: `Работ в плане: ${plan ?? 0}`,
      done: !!plan,
      to: "plan",
    },
    {
      icon: <ListChecks size={18} />,
      title: "Испытания",
      hint: "проверка выполненных работ",
      text: !trials?.total
        ? "Работ для проверки пока нет"
        : trials.accepted === trials.total
          ? "Все работы приняты"
          : trials.accepted + trials.review + trials.rework === 0
            ? `Исполнители ещё не сдали работы: всего ${trials.total}`
            : `Принято ${trials.accepted} из ${trials.total}`,
      done: !!trials?.total && trials.accepted === trials.total,
      to: "trials",
    },
  ];
  const done = steps.filter((s) => s.done).length;
  const next = steps.findIndex((s) => !s.done);
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-head text-[18px] font-bold">Ход проекта</h2>
        <span className="text-[13px] text-muted">
          Сделано шагов: {done} из {steps.length}
        </span>
      </div>
      <div className="mt-2.5 mb-1 h-2 overflow-hidden rounded-full bg-track">
        <span
          className="block h-full rounded-full bg-accent-line"
          style={{ width: `${(done / steps.length) * 100}%` }}
        />
      </div>
      <p className="mt-1.5 mb-3">
        {next >= 0 ? (
          <>
            Следующий шаг: <b>{steps[next].title}</b>
          </>
        ) : (
          "Все шаги выполнены."
        )}
      </p>
      <ol className="grid gap-2">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className={cn(
              "flex items-center gap-3.5 rounded-card border border-line bg-surface px-3.5 py-3",
              i === next && "border-accent-line ring-3 ring-accent-line/25",
            )}
          >
            <span
              className={cn(
                "grid size-[34px] flex-none place-items-center rounded-full font-extrabold",
                s.done ? "bg-ok-soft text-ok" : "bg-surface2 text-muted",
              )}
            >
              {s.done ? <Check size={16} strokeWidth={2.4} /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-bold">
                <span className="inline-flex align-[-4px] text-accent-line">{s.icon}</span>{" "}
                {s.title} <span className="text-[13px] font-normal text-muted">· {s.hint}</span>
              </div>
              <div className="text-[13px] text-muted">{s.text}</div>
            </div>
            <Link to={s.to}>
              <Button
                variant={i === next ? "primary" : undefined}
                className="min-h-8 px-2.5 text-[13px] font-semibold"
              >
                Открыть
              </Button>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/** Плитка «ПРИМЕРНАЯ / 700 000,00 сом» (у бэкенда .kv .item). */
function KvItem({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-[10px] bg-surface2 px-4 py-3">
      <div className="text-[12.5px] font-bold tracking-[0.04em] text-muted uppercase">{label}</div>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}

const price = (v: string | null | undefined, cur: string) =>
  v == null ? (
    <span className="text-[15px] font-normal text-muted">не задана</span>
  ) : (
    `${Number(v).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur === "KGS" ? "сом" : cur}`
  );

function FileLink({ url, big }: { url: string; big?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => downloadFile(url).catch((e) => toast.error(getErrorMessage(e)))}
      className={cn(
        "inline-flex items-center gap-1.5 font-semibold text-accent-line hover:underline",
        big ? "text-[1.35rem]" : "text-[14px]",
      )}
    >
      <Download size={16} /> скачать
    </button>
  );
}

function Docs({ project: p }: { project: Project }) {
  const canEdit = usePermission("projects.edit");
  const upload = useUploadProjectFile("projects");
  const slots = (
    [
      ["kp_file", "КП", " · коммерческое предложение", "не загружено"],
      ["contract_file", "Договор", "", "не загружен"],
    ] as const
  ).filter(([f]) => f in p);
  if (!slots.length) return null;
  return (
    <Card>
      <CardTitle>Документы</CardTitle>
      <div className="grid [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {slots.map(([f, name, sub, none]) => (
          <KvItem
            key={f}
            label={
              <>
                {name}
                <span className="font-normal normal-case">{sub}</span>
              </>
            }
          >
            <div className="flex flex-wrap items-center gap-3">
              {p[f] ? <FileLink url={p[f]} big /> : <span className="text-muted">{none}</span>}
              {canEdit && (
                <UploadButton
                  onFile={(file) =>
                    upload
                      .mutateAsync({ id: p.id, field: f, file })
                      .then(() => toast.success("Файл загружен"))
                      .catch((e) => toast.error(getErrorMessage(e)))
                  }
                >
                  {p[f] ? "Заменить" : "Загрузить"}
                </UploadButton>
              )}
            </div>
          </KvItem>
        ))}
      </div>
    </Card>
  );
}

function Estimates({ project }: { project: number }) {
  const { data, error } = estimateQueries.useList({ project, page_size: 100 });
  if (error) return null;
  const rows = data?.results ?? [];
  return (
    <Card>
      <CardTitle>Сметы</CardTitle>
      <BkTable
        head={["Название / примечание", "Загружена", ""]}
        empty="Смет нет."
        plainEmpty
        hasRows={rows.length > 0}
      >
        {rows.map((e) => (
          <tr key={e.id}>
            <Td>{e.name || "—"}</Td>
            <Td className="text-[13px]">{dayjs(e.uploaded_at).format("DD.MM.YYYY HH:mm")}</Td>
            <Td className="text-right">{e.file && <FileLink url={e.file} />}</Td>
          </tr>
        ))}
      </BkTable>
    </Card>
  );
}

/** Вкладка «Главное» как на бэкенде: состояние работ, паспорт, ход проекта, цена, документы, сметы. */
export function ProjectOverview() {
  const p = useProject();
  const money = p.estimated_price !== undefined || p.actual_price !== undefined;
  return (
    <>
      <StateBlock project={p.id} />
      <ObjectGlance project={p} />
      <ProjectSteps project={p.id} />
      {money && (
        <Card>
          <CardTitle>Цена</CardTitle>
          <div className="grid [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))] gap-4">
            <KvItem label="Примерная">
              <span className="font-head text-[1.35rem] font-bold text-navy tabular-nums">
                {price(p.estimated_price, p.currency)}
              </span>
            </KvItem>
            <KvItem label="Фактическая">
              <span className="font-head text-[1.35rem] font-bold text-navy tabular-nums">
                {price(p.actual_price, p.currency)}
              </span>
            </KvItem>
          </div>
        </Card>
      )}
      <Docs project={p} />
      <Estimates project={p.id} />
      <p>
        <Link to="/projects" className="text-accent-line hover:underline">
          ← К списку проектов
        </Link>
      </p>
    </>
  );
}
