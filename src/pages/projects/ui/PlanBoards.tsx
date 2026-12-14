import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Check, Ruler, User, X } from "lucide-react";
import {
  planItemQueries,
  planStatuses,
  useCheckPlanItem,
  useSubmitPlanItem,
  type PlanItem,
} from "@/entities/plan";
import { useProjectSummary } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Button, Card } from "@/shared/ui";
import { RecordCreateButton, RecordEditButton } from "@/widgets/dictionary";
import { planItemConfig } from "@/widgets/work-plan";
import { useProject } from "../model/context";
import { HeaderExtra, Hint } from "./bk";

const qty = (v: string | number | null | undefined) =>
  Number(v ?? 0).toLocaleString("ru-RU", { maximumFractionDigits: 3 });
const num = (v: string | null | undefined) => String(Number(v ?? 0));
const err = (e: unknown) => toast.error(getErrorMessage(e));
const statusLabel = (s: string) => planStatuses.find((x) => x.code === s)?.label ?? s;

/** Цветной ярлык статуса (у бэкенда .state-chip.st-*). */
export function StateChip({ status, children }: { status: string; children?: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex flex-none items-center gap-1 rounded-full px-2.5 py-0.5 text-[12.8px] font-bold whitespace-nowrap",
        status === "accepted" && "bg-ok-soft text-ok",
        status === "review" && "bg-info-soft text-info",
        status === "rework" && "bg-bad-soft text-bad",
        status === "todo" && "bg-surface2 text-muted",
      )}
    >
      {children ?? statusLabel(status)}
    </span>
  );
}

function Chip({ children, dim }: { children: ReactNode; dim?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12.5px] tabular-nums",
        dim ? "bg-surface2 font-medium text-muted" : "bg-info-soft font-semibold text-info-ink",
      )}
    >
      {children}
    </span>
  );
}

const Num = ({ n }: { n: number }) => (
  <span className="grid size-[30px] flex-none place-items-center rounded-full bg-info-soft text-[13.6px] font-bold text-info-ink">
    {n}
  </span>
);

/** «Выполнено всего: [5000] м  ✓ Выполнено — на проверку». */
function SubmitRow({ it, comment }: { it: PlanItem; comment?: boolean }) {
  const submit = useSubmitPlanItem();
  const [q, setQ] = useState(num(it.volume));
  const [text, setText] = useState("");
  const hasVolume = it.volume != null && Number(it.volume) > 0;
  return (
    <form
      className="mt-2 flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit.mutate(
          { id: it.id, data: { ...(hasVolume && { qty: q }), ...(text && { comment: text }) } },
          { onSuccess: () => toast.success("Отправлено на проверку"), onError: err },
        );
      }}
    >
      {hasVolume && (
        <>
          <label className="basis-full text-[13px] font-semibold" htmlFor={`q${it.id}`}>
            Выполнено всего:
          </label>
          <input
            id={`q${it.id}`}
            type="number"
            min={0}
            step="any"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="min-h-10 basis-full rounded-ctl border border-field bg-field-bg px-3 py-2"
          />
          <span className="text-[13px]">{it.unit}</span>
        </>
      )}
      {comment && (
        <input
          type="text"
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Комментарий (необязательно)"
          className="min-h-10 flex-[1_1_220px] rounded-ctl border border-field bg-field-bg px-3 py-2"
        />
      )}
      <Button
        type="submit"
        disabled={submit.isPending}
        className="min-h-8 border-green bg-green px-2.5 text-[13px] font-semibold text-white"
      >
        <Check size={15} />
        {it.status === "rework" ? "Исправлено — на проверку" : "Выполнено — на проверку"}
      </Button>
    </form>
  );
}

function Meta({ it, money, trials }: { it: PlanItem; money: boolean; trials?: boolean }) {
  const hasVolume = it.volume != null && Number(it.volume) > 0;
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
      {it.executor ? (
        <Chip>
          <User size={14} />
          {it.executor}
        </Chip>
      ) : (
        !trials && <Chip dim>для всех</Chip>
      )}
      {!trials && <StateChip status={it.status} />}
      {hasVolume && (
        <Chip>
          <Ruler size={14} />
          {trials
            ? `закрыто ${qty(it.closed)} из ${qty(it.volume)} ${it.unit}`
            : `${qty(it.closed)} / ${qty(it.volume)} ${it.unit}`}
        </Chip>
      )}
      {!trials && money && it.rate && <Chip dim>{qty(it.rate)} сом/ед.</Chip>}
    </div>
  );
}

const usePlan = (project: number) =>
  planItemQueries.useList({ ...LOOKUP_PAGE, project, ordering: "position" });

/** «План работ» как на бэкенде: карточки работ с отметкой «Выполнено». */
export function PlanBoard() {
  const p = useProject();
  const canEdit = usePermission(planItemConfig.editPerm ?? "");
  const money = usePermission("finance.view");
  const remove = planItemQueries.useRemove();
  const { data, isLoading } = usePlan(p.id);
  const items = data?.results ?? [];
  return (
    <>
      <HeaderExtra
        action={
          canEdit && (
            <RecordCreateButton
              config={planItemConfig}
              queries={planItemQueries}
              fixed={{ project: p.id }}
            >
              Добавить работы
            </RecordCreateButton>
          )
        }
      />
      <Hint
        id="plan"
        what="Список работ на объекте: кто что делает."
        todo={
          canEdit
            ? "Нажмите «+ Добавить работы», впишите работы по одной на строку и выберите, кому поручить: всей команде или одному человеку. Когда работа сделана, исполнитель нажимает «Выполнено», и её проверяют на вкладке «Испытания»."
            : "Когда сделаете свою работу, нажмите «Выполнено»: её проверят. Если не примут, она вернётся к вам с замечанием: исправьте и нажмите «Исправлено»."
        }
      />
      {isLoading ? null : items.length ? (
        <ol className="grid gap-2.5">
          {items.map((it, i) => (
            <li
              key={it.id}
              className="flex items-start gap-3.5 rounded-card border border-line bg-surface px-4 py-3.5 shadow-card"
            >
              <Num n={i + 1} />
              <div className="min-w-0 flex-1">
                <div className="font-semibold break-words">{it.title}</div>
                {it.details && (
                  <div className="text-[13px] whitespace-pre-line text-muted">{it.details}</div>
                )}
                <Meta it={it} money={money} />
                {it.can_submit && it.status !== "review" && it.status !== "accepted" && (
                  <SubmitRow it={it} />
                )}
                {canEdit && (
                  <div className="mt-1.5">
                    <RecordEditButton
                      config={planItemConfig}
                      queries={planItemQueries}
                      item={it}
                      compact
                    />
                  </div>
                )}
              </div>
              {canEdit && (
                <Button
                  aria-label="Удалить"
                  className="min-h-8 border-transparent bg-transparent px-2"
                  onClick={() => {
                    if (confirm("Удалить работу вместе с результатами её проверок?"))
                      remove.mutate(it.id, { onError: err });
                  }}
                >
                  <X size={16} />
                </Button>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <Card className="py-10 text-center">
          <h2 className="font-head text-[18px] font-bold">План работ пуст</h2>
          <p className="mt-1.5 text-muted">
            {canEdit
              ? "Нажмите «+ Добавить работы» и впишите, что нужно установить и сделать."
              : "План ещё не составлен."}
          </p>
        </Card>
      )}
    </>
  );
}

/** Приёмка: «Принято» с количеством или «Не принято» с замечанием и фото. */
function CheckRow({ it }: { it: PlanItem }) {
  const check = useCheckPlanItem();
  const [q, setQ] = useState(num(it.claimed));
  const [fail, setFail] = useState(false);
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const hasVolume = it.volume != null && Number(it.volume) > 0;
  return (
    <div className="mt-3 flex flex-wrap items-start gap-2 sm:ml-[44px]">
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          check.mutate(
            { id: it.id, data: { result: "passed", ...(hasVolume && { qty: q }) } },
            { onSuccess: () => toast.success("Принято"), onError: err },
          );
        }}
      >
        {hasVolume && (
          <>
            <label className="text-[13px]">Принять:</label>
            <input
              type="number"
              min={0}
              step="any"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="min-h-10 w-[110px] rounded-ctl border border-field bg-field-bg px-3 py-2"
            />
            <span className="text-[13px]">{it.unit}</span>
          </>
        )}
        <Button
          type="submit"
          disabled={check.isPending}
          className="min-h-8 border-green bg-green px-2.5 text-[13px] font-semibold text-white"
        >
          <Check size={15} /> Принято
        </Button>
      </form>
      <div>
        <Button
          className="min-h-8 border-bad bg-bad-soft px-2.5 text-[13px] font-semibold text-bad"
          onClick={() => setFail(!fail)}
        >
          <X size={15} /> Не принято
        </Button>
        {fail && (
          <form
            className="mt-2 grid gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              check.mutate(
                { id: it.id, data: { result: "failed", comment, photos } },
                {
                  onSuccess: () => {
                    toast.success("Возвращено на исправление");
                    setFail(false);
                  },
                  onError: err,
                },
              );
            }}
          >
            <label className="text-[13px]">Что исправить</label>
            <textarea
              rows={3}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="rounded-ctl border border-field bg-field-bg px-3 py-2"
            />
            <label className="text-[13px]">Фото (необязательно, до 5)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setPhotos([...(e.target.files ?? [])].slice(0, 5))}
            />
            <div>
              <Button
                type="submit"
                className="min-h-8 border-bad bg-bad px-2.5 text-[13px] font-semibold text-white"
              >
                Вернуть на исправление
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/** Прогресс и счётчики приёмки в шапке объекта. */
function TrialHead({ project }: { project: number }) {
  const t = useProjectSummary(project).data?.trials;
  if (!t?.total) return null;
  return (
    <HeaderExtra
      sub={
        <div className="mt-2">
          <div className="h-2 overflow-hidden rounded-full bg-track">
            <span className="block h-full bg-green" style={{ width: `${t.percent}%` }} />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <StateChip status="accepted">Принято: {t.accepted}</StateChip>
            <StateChip status="review">На проверке: {t.review}</StateChip>
            <StateChip status="rework">На исправлении: {t.rework}</StateChip>
            <StateChip status="todo">В работе: {t.todo}</StateChip>
          </div>
        </div>
      }
    />
  );
}

/** «Испытания» как на бэкенде: карточка на каждую работу, сдача и приёмка в ней. */
export function TrialsBoard() {
  const p = useProject();
  const canCheck = usePermission("trials.check");
  const canEdit = usePermission(planItemConfig.editPerm ?? "");
  const { data, isLoading } = usePlan(p.id);
  const items = data?.results ?? [];
  return (
    <>
      <TrialHead project={p.id} />
      {canEdit && (
        <div className="flex justify-end">
          <Link to="../plan">
            <Button variant="primary">+ Добавить</Button>
          </Link>
        </div>
      )}
      <Hint
        id="trials"
        what={
          canCheck
            ? "Здесь принимают работы, которые исполнители отметили как выполненные."
            : "Здесь видно, приняли ли работу."
        }
        todo={
          canCheck
            ? "«Принято» закрывает работу насовсем. «Не принято»: напишите, что исправить, и приложите фото. Работа вернётся исполнителю, а когда он исправит, снова появится у вас."
            : "Сделали работу: нажмите «Выполнено». Не приняли: откройте замечание, исправьте и нажмите «Исправлено». Принятую работу больше трогать не нужно."
        }
      />
      {isLoading ? null : items.length ? (
        items.map((it, i) => (
          <article
            key={it.id}
            className={cn(
              "rounded-card border border-l-4 border-line bg-surface px-4 py-3.5 shadow-card",
              it.status === "accepted" && "border-l-green",
              it.status === "review" && "border-l-accent-line",
              it.status === "rework" && "border-l-bad",
              it.status === "todo" && "border-l-field",
            )}
          >
            <div className="flex items-start gap-3.5">
              <Num n={i + 1} />
              <div className="min-w-0 flex-1">
                <div className="font-semibold break-words">{it.title}</div>
                {it.details && (
                  <div className="text-[13px] whitespace-pre-line text-muted">{it.details}</div>
                )}
                <Meta it={it} money={false} trials />
              </div>
              <StateChip status={it.status}>
                {it.status === "accepted" && <Check size={15} />}
                {it.status === "rework" && <X size={15} />}
                {statusLabel(it.status)}
              </StateChip>
            </div>
            {it.status === "todo" && (
              <div className="mt-2.5 text-[13px] text-muted sm:ml-[44px]">
                Исполнитель ещё не сообщил, что работа выполнена.
              </div>
            )}
            {it.status === "review" && !canCheck && (
              <div className="mt-2.5 text-[13px] text-muted sm:ml-[44px]">
                Работа выполнена и ждёт проверки.
              </div>
            )}
            {it.can_submit && (it.status === "todo" || it.status === "rework") && (
              <SubmitRow it={it} comment />
            )}
            {canCheck && it.status === "review" && <CheckRow it={it} />}
          </article>
        ))
      ) : (
        <Card className="py-10 text-center">
          <h2 className="font-head text-[18px] font-bold">Испытывать пока нечего</h2>
          <p className="mt-1.5 text-muted">
            Сначала составьте план работ: каждая работа из плана появится здесь для проверки.
          </p>
          <Link to="../plan">
            <Button variant="primary" className="mt-3">
              К плану работ
            </Button>
          </Link>
        </Card>
      )}
    </>
  );
}
