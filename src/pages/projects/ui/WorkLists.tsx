import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import dayjs from "dayjs";
import { UserName } from "@/entities/employee";
import { objectSystemQueries } from "@/entities/project";
import { hasPermission, useMe, usePermission } from "@/entities/session";
import {
  commentQueries,
  designQueries,
  designStatuses,
  docDirections,
  docKinds,
  docStatuses,
  documentQueries,
  eventQueries,
  inputItemQueries,
  materialUseQueries,
  ptoKinds,
  ptoQueries,
  ptoStatuses,
  stageKeys,
  stageQueries,
  stageStatuses,
  systemProgressQueries,
  systemStatuses,
  taskQueries,
  taskStatuses,
} from "@/entities/site";
import { deliveryQueries, supplyRequestQueries } from "@/entities/supply";
import { getErrorMessage, openFile } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Badge, BkTable, Button, Card, CardTitle, DateInput, Td } from "@/shared/ui";
import { BkList, InlineSelect } from "@/widgets/dictionary";
import { designConfig, documentConfig, ptoConfig, taskConfig } from "@/widgets/site-work";
import { useProject, useProjectScope } from "../model/context";
import { AddTop, Kpis, Tile } from "./bk";

const fileError = (e: unknown) => toast.error(getErrorMessage(e, "Не удалось получить файл"));

type Opt = { code: string; label: string };
const label = (o: Opt[], v: string) => o.find((x) => x.code === v)?.label ?? v;
const formatQty = (v: string | number | null | undefined) =>
  Number(v ?? 0).toLocaleString("ru-RU", { maximumFractionDigits: 3 });
const d = (v: string | null | undefined) => (v ? dayjs(v).format("DD.MM.YYYY") : "—");
const dt = (v: string | null | undefined) => (v ? dayjs(v).format("DD.MM.YYYY HH:mm") : "—");

/** Задачи: чипы, таблица, статус прямо в строке и форма «Новая задача». */
export function TasksBoard() {
  const fixed = useProjectScope();
  const { data: me } = useMe();
  const canEdit = usePermission(taskConfig.editPerm ?? "");
  const today = dayjs().format("YYYY-MM-DD");
  return (
    <>
      {canEdit && <AddTop target="task-new" />}
      <BkList
        title="Задачи"
        config={taskConfig}
        queries={taskQueries}
        fixed={fixed}
        empty="Задач пока нет"
        chips={{
          items: [
            ["all", "Все"],
            ["mine", "Мои"],
            ["late", "Просрочено"],
            ["review", "Ожидает подтверждения"],
          ],
          test: (k, t) =>
            k === "mine"
              ? t.assignee === me?.id
              : k === "late"
                ? !!t.due && t.due < today && !["done", "confirmed"].includes(t.status)
                : k === "review"
                  ? t.status === "review"
                  : true,
        }}
        cols={[
          { header: "Задача", cell: (t) => <strong>{t.title}</strong> },
          { header: "Исполнитель", cell: (t) => <UserName id={t.assignee} /> },
          { header: "Срок", cell: (t) => d(t.due) },
          {
            header: "Статус",
            cell: (t) => (
              <InlineSelect
                queries={taskQueries}
                item={t}
                field="status"
                options={taskStatuses}
                disabled={!canEdit}
              />
            ),
          },
        ]}
        form={{
          id: "task-new",
          title: "Новая задача",
          only: [
            "title",
            "system",
            "area",
            "description",
            "assignee",
            "participants",
            "start",
            "due",
            "depends_on",
            "milestone",
            "source",
          ],
          labels: { depends_on: "Зависит от", milestone: "Контрольная точка", source: "Источник" },
        }}
      />
    </>
  );
}

/** ПТО: «Реестр ПТО» и форма «Добавить документ ПТО». */
export function PtoBoard() {
  const fixed = useProjectScope();
  const canEdit = usePermission(ptoConfig.editPerm ?? "");
  return (
    <>
      {canEdit && <AddTop target="pto-new" />}
      <BkList
        title="Реестр ПТО"
        config={ptoConfig}
        queries={ptoQueries}
        fixed={fixed}
        empty="Реестр ПТО пуст"
        cols={[
          {
            header: "Название",
            cell: (i) => (
              <>
                {i.file ? (
                  <button
                    type="button"
                    className="text-left text-navy hover:underline"
                    onClick={() => openFile(i.file!).catch(fileError)}
                  >
                    <strong>{i.title}</strong>
                  </button>
                ) : (
                  <strong>{i.title}</strong>
                )}
                {i.note && <div className="text-[13px] text-muted">{i.note}</div>}
              </>
            ),
          },
          { header: "Вид", cell: (i) => label(ptoKinds, i.kind) },
          {
            header: "Статус",
            cell: (i) => (
              <InlineSelect
                queries={ptoQueries}
                item={i}
                field="status"
                options={ptoStatuses}
                disabled={!canEdit}
              />
            ),
          },
        ]}
        form={{
          id: "pto-new",
          title: "Добавить документ ПТО",
          values: { kind: "other", status: "todo" },
          only: [
            "title",
            "kind",
            "system",
            "status",
            "ready_on",
            "ready_source",
            "handed_on",
            "handed_source",
            "accepted_on",
            "accepted_source",
            "remarks",
            "note",
          ],
          labels: {
            ready_on: "Готов (дата)",
            ready_source: "Готов (источник)",
            handed_on: "Передан (дата)",
            handed_source: "Передан (источник)",
            accepted_on: "Принят (дата)",
            accepted_source: "Принят (источник)",
            remarks: "Замечания",
            note: "Примечание",
          },
        }}
      />
    </>
  );
}

/** Документы объекта: чипы, таблица и форма «Добавить документ». */
export function DocumentsBoard() {
  const fixed = useProjectScope();
  const canEdit = usePermission(documentConfig.editPerm ?? "");
  return (
    <>
      {canEdit && <AddTop target="doc-new" />}
      <BkList
        title="Документы"
        config={documentConfig}
        queries={documentQueries}
        fixed={fixed}
        empty="Документов пока нет"
        chips={{
          items: [
            ["all", "Все"],
            ["wait", "Ожидает ответа"],
          ],
          test: (k, r) => k === "all" || r.status === "wait",
        }}
        cols={[
          {
            header: "Название",
            cell: (r) => (
              <>
                {r.file ? (
                  <button
                    type="button"
                    className="text-left text-navy hover:underline"
                    onClick={() => openFile(r.file!).catch(fileError)}
                  >
                    <strong>{r.title}</strong>
                  </button>
                ) : (
                  <strong>{r.title}</strong>
                )}
                {r.is_fin && (
                  <>
                    {" "}
                    <Badge tone="warn">финансовый</Badge>
                  </>
                )}
              </>
            ),
          },
          {
            header: "Вид",
            cell: (r) => (
              <>
                {label(docKinds, r.kind)}
                {r.system && <div className="text-[13px] text-muted">{r.system}</div>}
              </>
            ),
          },
          {
            header: "Направление / статус",
            cell: (r) => (
              <span className="text-[13px]">
                {label(docDirections, r.direction)} · {label(docStatuses, r.status)}
                {r.number && ` № ${r.number}`}
                {r.recipient && <div className="text-muted">{r.recipient}</div>}
                {r.reply_due && <div className="text-muted">ответ до {d(r.reply_due)}</div>}
              </span>
            ),
          },
          {
            header: "Загружен",
            cell: (r) => (
              <span className="text-[13px]">
                {d(r.uploaded_at)} · <UserName id={r.uploaded_by} />
              </span>
            ),
          },
        ]}
        form={{
          id: "doc-new",
          title: "Добавить документ",
          values: { kind: "other", status: "draft", direction: "int" },
          submitLabel: "Загрузить",
          only: [
            "title",
            "kind",
            "status",
            "direction",
            "system",
            "number",
            "doc_date",
            "recipient",
            "method",
            "receipt_source",
            "reply_due",
            "responsible",
            "version",
            "signers",
            "sign_checked_by",
            "sign_basis",
            "is_fin",
          ],
          labels: {
            number: "Исходящий номер",
            recipient: "Получатель",
            method: "Способ передачи",
            reply_due: "Срок ответа",
            version: "Версия файла",
            sign_checked_by: "Кто проверил подпись",
            sign_basis: "Основание",
          },
        }}
      />
    </>
  );
}

/** Разделы проектирования: плитка готовности, таблица и форма «Добавить раздел». */
export function SectionsBoard() {
  const fixed = useProjectScope();
  const canEdit = usePermission(designConfig.editPerm ?? "");
  const { data } = designQueries.useList({ ...LOOKUP_PAGE, ...fixed });
  const rows = data?.results ?? [];
  const pct = rows.length
    ? Math.round((rows.filter((r) => r.status === "done").length / rows.length) * 100)
    : 0;
  return (
    <>
      {canEdit && <AddTop target="section-new" />}
      <Kpis>
        <Tile value={`${pct}%`} label="Разделов готово" accent />
      </Kpis>
      <BkList
        title="Разделы проекта"
        config={designConfig}
        queries={designQueries}
        fixed={fixed}
        plainEmpty
        empty="Разделов нет"
        cols={[
          {
            header: "Раздел",
            cell: (r) => (
              <>
                <strong>{r.name}</strong>
                {r.code && <div className="text-[13px] text-muted">{r.code}</div>}
              </>
            ),
          },
          { header: "Проектировщик", cell: (r) => <UserName id={r.designer} /> },
          { header: "Статус", cell: (r) => label(designStatuses, r.status) },
          { header: "Срок", cell: (r) => d(r.due) },
          { header: "Примечание", cell: (r) => r.note || "—" },
        ]}
        form={{
          id: "section-new",
          title: "Добавить раздел",
          values: { stage: "init", status: "todo", is_current: true },
          submitLabel: "Сохранить",
          narrow: true,
          only: [
            "name",
            "code",
            "designer",
            "reviewer",
            "stage",
            "status",
            "version",
            "labor",
            "composition",
            "review_result",
            "handed_on",
            "approval",
            "changes",
            "is_current",
            "due",
            "note",
          ],
          labels: { labor: "Трудоёмкость, ч", note: "Примечание" },
        }}
      />
    </>
  );
}

/** «История объекта»: простой список событий. */
export function HistoryBoard() {
  const p = useProject();
  const { data, error } = eventQueries.useList({ ...LOOKUP_PAGE, project: p.id, ordering: "-at" });
  const rows = data?.results ?? [];
  return (
    <Card>
      <CardTitle>История объекта</CardTitle>
      {error ? (
        <Alert>{getErrorMessage(error)}</Alert>
      ) : (
        <ul className="grid gap-2">
          {rows.map((e) => (
            <li key={e.id}>
              {e.text}{" "}
              <span className="text-[13px] text-muted">
                <UserName id={e.user} /> · {dt(e.at)}
              </span>
            </li>
          ))}
          {!rows.length && <li className="text-muted">Событий пока нет</li>}
        </ul>
      )}
    </Card>
  );
}

/** Комментарии: поле с «Отправить» и лента ниже. */
export function CommentsBoard() {
  const p = useProject();
  const { data: me } = useMe();
  const [text, setText] = useState("");
  const create = commentQueries.useCreate();
  const { data } = commentQueries.useList({
    ...LOOKUP_PAGE,
    project: p.id,
    ordering: "-created_at",
  });
  const rows = data?.results ?? [];
  const canAdd = hasPermission(me, "projects.view");
  return (
    <>
      {canAdd && (
        <Card>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              create.mutate({ project: p.id, text: text.trim() } as never, {
                onSuccess: () => setText(""),
                onError: (err) => toast.error(getErrorMessage(err)),
              });
            }}
          >
            <textarea
              rows={3}
              required
              maxLength={2000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Комментарий"
              className="w-full rounded-ctl border border-field bg-field-bg px-3 py-2.5 text-[15px] outline-none focus:border-green"
            />
            <div className="mt-2">
              <Button variant="primary" type="submit" disabled={create.isPending}>
                Отправить
              </Button>
            </div>
          </form>
        </Card>
      )}
      <Card>
        {rows.map((c) => (
          <div key={c.id} className="border-t border-line py-2 first:border-t-0">
            <div className="text-[12.5px] text-muted">
              <b className="text-ink">
                <UserName id={c.author} />
              </b>{" "}
              · {dt(c.created_at)}
            </div>
            <div className="whitespace-pre-line">{c.text}</div>
          </div>
        ))}
        {!rows.length && (
          <div className="my-1.5 rounded-card border border-dashed border-line px-4 py-[34px] text-center text-muted">
            <b className="block text-[16.5px] text-ink">Комментариев пока нет</b>
          </div>
        )}
      </Card>
    </>
  );
}

/** Материалы на объекте: заявлено, принято по поставкам, списано, остаток. */
export function MaterialsBoard() {
  const p = useProject();
  const reqs = supplyRequestQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const dels = deliveryQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const uses = materialUseQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const rows = (reqs.data?.results ?? []).filter((r) => r.approved && !r.cancelled);
  const sum = (list: { request: number; v: string | null | undefined }[], id: number) =>
    list.filter((x) => x.request === id).reduce((s, x) => s + Number(x.v ?? 0), 0);
  const delList = (dels.data?.results ?? []).map((x) => ({ request: x.request, v: x.received }));
  const useList = (uses.data?.results ?? []).map((x) => ({ request: x.request, v: x.quantity }));
  const canAdd = usePermission("supply.edit");
  return (
    <>
      {canAdd && (
        <div className="flex justify-end">
          <Link to="../supply">
            <Button variant="primary">+ Добавить</Button>
          </Link>
        </div>
      )}
      <Card>
        <CardTitle>Материалы на объекте</CardTitle>
        <p className="-mt-1 mb-3 text-[13px] text-muted">
          Остаток = принято по поставкам − списано. Показаны согласованные заявки.
        </p>
        {reqs.error ? (
          <Alert>{getErrorMessage(reqs.error)}</Alert>
        ) : (
          <BkTable
            head={["Позиция", "Заявлено", "Принято", "Списано", "Остаток"]}
            right={[1, 2, 3, 4]}
            empty="Материалов пока нет"
            hasRows={rows.length > 0}
          >
            {rows.map((r) => {
              const got = sum(delList, r.id);
              const used = sum(useList, r.id);
              return (
                <tr key={r.id} className="hover:bg-row-hover">
                  <Td>{r.title}</Td>
                  <Td right>
                    {formatQty(r.quantity)} {r.unit}
                  </Td>
                  <Td right>{formatQty(got)}</Td>
                  <Td right>{formatQty(used)}</Td>
                  <Td right>
                    <strong>{formatQty(got - used)}</strong>
                  </Td>
                </tr>
              );
            })}
          </BkTable>
        )}
      </Card>
    </>
  );
}

/** Системы: общая готовность, «+ Добавить систему» и карточка на каждую систему. */
export function SystemsBoard() {
  const p = useProject();
  const canEdit = usePermission("projects.edit");
  const { data } = objectSystemQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const prog = systemProgressQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const systems = data?.results ?? [];
  const progOf = (id: number) => prog.data?.results.find((x) => x.system === id);
  const weighted = systems.map((s) => ({
    w: progOf(s.id)?.weight || 1,
    v: progOf(s.id)?.progress ?? 0,
  }));
  const total = weighted.reduce((a, x) => a + x.w, 0);
  const ready = systems.length
    ? Math.round(weighted.reduce((a, x) => a + x.w * x.v, 0) / total)
    : null;
  return (
    <>
      <Kpis>
        <Tile
          value={ready === null ? "—" : `${ready}%`}
          label={ready === null ? "Общая готовность · системы не заведены" : "Общая готовность"}
          accent
        />
      </Kpis>
      {canEdit && (
        <div className="flex justify-end">
          <Link to="../passport#systems">
            <Button variant="primary">+ Добавить систему</Button>
          </Link>
        </div>
      )}
      <Card>
        <CardTitle>Инженерные системы</CardTitle>
        {systems.length ? (
          <div className="grid gap-3">
            {systems.map((s) => {
              const pr = progOf(s.id);
              const pct = pr?.progress ?? 0;
              return (
                <div key={s.id} className="rounded-card border border-line bg-surface p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2.5">
                    <strong>{s.name}</strong>
                    <Badge tone={pr?.status === "done" ? "ok" : "neutral"}>
                      {label(systemStatuses, pr?.status ?? "planned")}
                    </Badge>
                    {canEdit && (
                      <Link to="../passport#systems">
                        <Button className="min-h-8 px-2.5 text-[13px]">Изменить</Button>
                      </Link>
                    )}
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-md bg-surface2">
                    <div className="h-full bg-green" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-1 text-[13px] text-muted">
                    {pct}%{s.note && ` · ${s.note}`}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="px-4 py-10">
            <h2 className="font-head text-[18px] font-bold">Систем пока нет</h2>
            <p className="mt-1.5 text-center text-muted">
              Добавьте инженерные системы в паспорте объекта.
            </p>
          </div>
        )}
      </Card>
    </>
  );
}

/** Одна строка этапа: «N. Этап», статус, примечание и «Сохранить». */
function StageRow({
  n,
  code,
  name,
  rec,
  project,
  canEdit,
}: {
  n: number;
  code: string;
  name: string;
  rec?: { id: number; status: string; note: string };
  project: number;
  canEdit: boolean;
}) {
  const [status, setStatus] = useState(rec?.status ?? "todo");
  const [note, setNote] = useState(rec?.note ?? "");
  const create = stageQueries.useCreate();
  const update = stageQueries.useUpdate();
  const save = () => {
    const done = {
      onError: (e: unknown) => toast.error(getErrorMessage(e)),
      onSuccess: () => toast.success("Сохранено"),
    };
    if (rec) update.mutate({ id: rec.id, data: { status, note } } as never, done);
    else create.mutate({ project, key: code, status, note } as never, done);
  };
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[#e6ecf3] py-2">
      <strong className="min-w-44 text-[14px]">
        {n}. {name}
      </strong>
      <div className="basis-full text-[13px] text-muted">▸ Что делаем и когда этап завершён</div>
      {canEdit ? (
        <>
          <select
            className="min-h-10 w-full rounded-ctl border border-field bg-field-bg px-3 py-2"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {stageStatuses.map((o) => (
              <option key={o.code} value={o.code}>
                {o.label}
              </option>
            ))}
          </select>
          <input
            className="bk-native h-[18px] min-w-40 flex-1 rounded-full border px-1 text-[13px]"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Примечание / исполнитель"
          />
          <Button
            className="min-h-8 px-2.5 text-[13px] font-semibold"
            disabled={create.isPending || update.isPending}
            onClick={save}
          >
            Сохранить
          </Button>
        </>
      ) : (
        <>
          <Badge tone={rec?.status === "done" ? "ok" : "neutral"}>
            {label(stageStatuses, rec?.status ?? "todo")}
          </Badge>
          <span className="text-[13px] text-muted">{rec?.note}</span>
        </>
      )}
    </div>
  );
}

/** Этапы: плитка «% Этапы выполнены», список этапов и исходные данные от заказчика. */
export function StagesBoard() {
  const p = useProject();
  const canEdit = usePermission("projects.edit");
  const { data, isLoading } = stageQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const recs = data?.results ?? [];
  const counted = stageKeys.filter((k) => {
    const s = recs.find((r) => r.key === k.code)?.status;
    return s !== "excluded" && s !== "other";
  });
  const done = counted.filter((k) => recs.find((r) => r.key === k.code)?.status === "done");
  const pct = counted.length ? Math.round((done.length / counted.length) * 100) : 0;
  const inputs = inputItemQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const toggle = inputItemQueries.useUpdate();
  const add = inputItemQueries.useCreate();
  const [form, setForm] = useState({ title: "", system: "", provider: "", version: "", due: "" });
  const field = "min-h-10 rounded-ctl border border-field bg-field-bg px-3";
  return (
    <>
      {canEdit && <AddTop target="stage-inputs" />}
      <Kpis>
        <Tile value={`${pct}%`} label="Этапы выполнены" accent />
      </Kpis>
      <Card>
        <CardTitle>Этапы объекта</CardTitle>
        {!isLoading &&
          stageKeys.map((k, i) => {
            const rec = recs.find((r) => r.key === k.code);
            return (
              <StageRow
                key={`${k.code}-${rec?.id ?? 0}`}
                n={i + 1}
                code={k.code}
                name={k.label}
                rec={rec}
                project={p.id}
                canEdit={canEdit}
              />
            );
          })}
      </Card>
      <Card id="stage-inputs">
        <CardTitle>Исходные данные от заказчика</CardTitle>
        <ul className="grid gap-2">
          {(inputs.data?.results ?? []).map((i) => (
            <li key={i.id}>
              {canEdit ? (
                <Button
                  variant={i.received ? "primary" : undefined}
                  className="min-h-8 px-2.5 text-[13px]"
                  onClick={() =>
                    toggle.mutate({ id: i.id, data: { received: !i.received } } as never)
                  }
                >
                  {i.received ? "✓" : "○"}
                </Button>
              ) : i.received ? (
                "✓"
              ) : (
                "○"
              )}{" "}
              {i.title}
              {(i.system || i.provider) && (
                <span className="text-[13px] text-muted">
                  {" "}
                  {i.system} {i.provider}
                </span>
              )}
              {i.due && <span className="text-[13px] text-muted"> срок {d(i.due)}</span>}
              {i.sufficient ? (
                <>
                  {" "}
                  <Badge tone="ok">достаточен</Badge>
                </>
              ) : (
                i.missing && (
                  <span className="text-[13px] text-muted"> не хватает: {i.missing}</span>
                )
              )}
            </li>
          ))}
          {!inputs.data?.results.length && <li className="text-muted">Список пуст</li>}
        </ul>
        {canEdit && (
          <form
            className="mt-3 flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              add.mutate({ project: p.id, ...form, due: form.due || null } as never, {
                onSuccess: () =>
                  setForm({ title: "", system: "", provider: "", version: "", due: "" }),
                onError: (err) => toast.error(getErrorMessage(err)),
              });
            }}
          >
            <input
              required
              className={`${field} flex-1`}
              placeholder="Что нужно получить (ТЗ, планы, доступ…)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              className={`${field} w-28`}
              placeholder="Система"
              value={form.system}
              onChange={(e) => setForm({ ...form, system: e.target.value })}
            />
            <input
              className={`${field} w-36`}
              placeholder="Кто предоставляет"
              value={form.provider}
              onChange={(e) => setForm({ ...form, provider: e.target.value })}
            />
            <input
              className={`${field} w-20`}
              placeholder="Версия"
              value={form.version}
              onChange={(e) => setForm({ ...form, version: e.target.value })}
            />
            <DateInput
              type="date"
              aria-label="Срок"
              className={field}
              value={form.due}
              onChange={(e) => setForm({ ...form, due: e.target.value })}
            />
            <Button variant="primary" type="submit" className="min-h-8 px-2.5 text-[13px]">
              Добавить
            </Button>
          </form>
        )}
      </Card>
    </>
  );
}
