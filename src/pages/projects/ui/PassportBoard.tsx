import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import dayjs from "dayjs";
import { UserName, useEmployeeOptions } from "@/entities/employee";
import {
  contactQueries,
  designStageQueries,
  estimateQueries,
  locationKinds,
  locationQueries,
  memberQueries,
  objectDocKinds,
  objectDocumentQueries,
  objectSystemQueries,
  obstacleQueries,
  passportQueries,
  passportStatuses,
  projectQueries,
  type ObjectPassport,
  type Project,
} from "@/entities/project";
import { usePermission } from "@/entities/session";
import { downloadFile, getErrorMessage, statusOf } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Button, Card, DateInput, Empty } from "@/shared/ui";
import { RecordCreateButton } from "@/widgets/dictionary";
import { useProject } from "../model/context";
import {
  contactConfig,
  locationConfig,
  objectDocumentConfig,
  objectSystemConfig,
  obstacleConfig,
} from "../scoped";
import { HeaderExtra, Hint } from "./bk";

const d = (v: string | null | undefined) => (v ? dayjs(v).format("DD.MM.YYYY") : "");

type Vals = Record<string, string>;

const textRows: [keyof ObjectPassport, string, boolean?][] = [
  ["address", "Адрес"],
  ["program", "Программа"],
  ["general_contractor", "Генеральный подрядчик"],
  ["design_org", "Проектная организация"],
  ["ppr_contractor", "Исполнитель работ по ППР"],
  ["fire_class", "Класс функциональной пожарной опасности"],
  ["composition", "Состав объекта", true],
  ["floors", "Этажность здания"],
  ["room_heights", "Высота помещений"],
  ["lowcurrent_rooms", "Центральные помещения слаботочных систем"],
  ["climate", "Климатические условия"],
];

const cell =
  "w-full rounded-ctl border border-field bg-field-bg px-3 py-2 text-[15px] outline-none focus:border-green";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <tr>
      <th
        scope="row"
        className="w-[38%] border border-line bg-surface2 px-3.5 py-2.5 text-left align-top text-[13px] font-semibold"
      >
        {label}
      </th>
      <td className="border border-line px-3.5 py-2.5 align-top">{children}</td>
    </tr>
  );
}

/** Таблица «Показатель | Значение» и «Статус» с полями в ячейках, внизу «Сохранить». */
function PassportForm({ project: p, passport }: { project: Project; passport?: ObjectPassport }) {
  const canEdit = usePermission("passport.edit");
  const users = useEmployeeOptions();
  const create = passportQueries.useCreate();
  const update = passportQueries.useUpdate();
  const updProject = projectQueries.useUpdate();
  const init: Vals = {
    name: p.name,
    code: p.code ?? "",
    manager: passport?.manager ? String(passport.manager) : "",
  };
  for (const k of [
    ...textRows.map((r) => r[0]),
    "customer",
    "planned_start",
    "planned_end",
    "actual_start",
    "actual_end",
    "status",
    "status_source",
    "status_date",
  ] as const)
    init[k] = String(passport?.[k] ?? "");
  const [v, setV] = useState<Vals>(init);
  const set = (k: string) => (e: { target: { value: string } }) =>
    setV((x) => ({ ...x, [k]: e.target.value }));
  const input = (k: string, type = "text") =>
    canEdit ? (
      type === "date" ? (
        <DateInput type="date" className={cell} value={v[k]} onChange={set(k)} />
      ) : (
        <input type={type} className={cell} value={v[k]} onChange={set(k)} />
      )
    ) : type === "date" ? (
      d(v[k]) || "—"
    ) : (
      v[k] || "—"
    );

  const save = async () => {
    const nul = (x: string) => x || null;
    const data = {
      ...Object.fromEntries(textRows.map(([k]) => [k, v[k]])),
      customer: v.customer,
      status: v.status,
      status_source: v.status_source,
      status_date: nul(v.status_date),
      planned_start: nul(v.planned_start),
      planned_end: nul(v.planned_end),
      actual_start: nul(v.actual_start),
      actual_end: nul(v.actual_end),
      manager: v.manager ? Number(v.manager) : null,
    };
    try {
      if (passport) await update.mutateAsync({ id: passport.id, data } as never);
      else await create.mutateAsync({ project: p.id, ...data } as never);
      if (v.name !== p.name || v.code !== (p.code ?? ""))
        await updProject.mutateAsync({ id: p.id, data: { name: v.name, code: v.code } } as never);
      toast.success("Паспорт сохранён");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <>
      <Card>
        <h2 className="mb-3 font-head text-[18px] font-bold">Паспорт объекта</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-line text-[14px]">
            <thead>
              <tr>
                <th className="border border-line bg-surface2 px-3.5 py-2.5 text-left text-[12.5px] font-bold">
                  Показатель
                </th>
                <th className="border border-line bg-surface2 px-3.5 py-2.5 text-left text-[12.5px] font-bold">
                  Значение
                </th>
              </tr>
            </thead>
            <tbody>
              <Row label="Наименование объекта">{input("name")}</Row>
              {textRows.map(([k, label, long]) => (
                <Row key={k} label={label}>
                  {canEdit && long ? (
                    <textarea rows={3} className={cell} value={v[k]} onChange={set(k)} />
                  ) : (
                    input(k)
                  )}
                </Row>
              ))}
              <Row label="Период производства работ">
                {canEdit ? (
                  <div className="flex items-center gap-2">
                    <DateInput
                      type="date"
                      className={cell}
                      value={v.planned_start}
                      onChange={set("planned_start")}
                    />
                    <span>—</span>
                    <DateInput
                      type="date"
                      className={cell}
                      value={v.planned_end}
                      onChange={set("planned_end")}
                    />
                  </div>
                ) : v.planned_start || v.planned_end ? (
                  `${d(v.planned_start) || "…"} — ${d(v.planned_end) || "…"}`
                ) : (
                  "—"
                )}
              </Row>
              <Row label="Заказчик">{input("customer")}</Row>
              <Row label="Руководитель проекта">
                {canEdit ? (
                  <select className={cell} value={v.manager} onChange={set("manager")}>
                    <option value="">---------</option>
                    {users?.map((u) => (
                      <option key={u.code} value={u.code}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <UserName id={passport?.manager} />
                )}
              </Row>
            </tbody>
          </table>
        </div>
      </Card>
      <Card>
        <h2 className="mb-3 font-head text-[18px] font-bold">Статус</h2>
        <table className="w-full border-collapse border border-line text-[14px]">
          <tbody>
            <Row label="Код объекта">{input("code")}</Row>
            <Row label="Статус">
              {canEdit ? (
                <select className={cell} value={v.status} onChange={set("status")}>
                  <option value="">---------</option>
                  {passportStatuses.map((o) => (
                    <option key={o.code} value={o.code}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : (
                (passportStatuses.find((o) => o.code === v.status)?.label ?? "—")
              )}
            </Row>
            <Row label="Источник статуса">{input("status_source")}</Row>
            <Row label="Статус актуален на">{input("status_date", "date")}</Row>
            <Row label="Факт: начало">{input("actual_start", "date")}</Row>
            <Row label="Факт: окончание">{input("actual_end", "date")}</Row>
          </tbody>
        </table>
      </Card>
      {canEdit && (
        <div className="sticky bottom-0 z-[5] bg-linear-to-b from-transparent to-bg to-40% py-3">
          <Button variant="primary" disabled={create.isPending || update.isPending} onClick={save}>
            Сохранить
          </Button>
        </div>
      )}
    </>
  );
}

/** Строка списка паспорта (у бэкенда .pp-item). */
function Item({
  children,
  actions,
  pad = 0,
  danger,
}: {
  children: ReactNode;
  actions?: ReactNode;
  pad?: number;
  danger?: boolean;
}) {
  return (
    <div
      className={cn(
        "my-1.5 flex items-start justify-between gap-3 rounded-card border border-line bg-surface px-3 py-2.5",
        danger && "border-bad bg-bad-soft",
      )}
      style={{ marginLeft: `${pad}rem` }}
    >
      <div className="min-w-0">{children}</div>
      {actions && <div className="flex flex-none gap-1.5">{actions}</div>}
    </div>
  );
}

function Del({ onClick }: { onClick: () => void }) {
  return (
    <Button
      aria-label="Удалить"
      className="min-h-8 px-2.5 text-[13px]"
      onClick={() => {
        if (confirm("Удалить запись?")) onClick();
      }}
    >
      ×
    </Button>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card>
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <h2 className="font-head text-[18px] font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

const err = (e: unknown) => toast.error(getErrorMessage(e));

/** «Паспорт» как на бэкенде. */
export function PassportBoard() {
  const p = useProject();
  const canEdit = usePermission("passport.edit");
  const fixed = { project: p.id };
  const pass = passportQueries.useList({ project: p.id });
  const obstacles = obstacleQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const contacts = contactQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const members = memberQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const systems = objectSystemQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const locations = locationQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const docs = objectDocumentQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const stages = designStageQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const estimates = estimateQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const updObstacle = obstacleQueries.useUpdate();
  const rmObstacle = obstacleQueries.useRemove();
  const rmContact = contactQueries.useRemove();
  const rmSystem = objectSystemQueries.useRemove();
  const rmLocation = locationQueries.useRemove();
  const rmDoc = objectDocumentQueries.useRemove();

  const header = (
    <HeaderExtra
      sub={
        <>
          Паспорт объекта
          {p.code && (
            <>
              {" "}
              · код <strong>{p.code}</strong>
            </>
          )}
        </>
      }
    />
  );
  if (pass.isLoading) return header;
  if (pass.error)
    return (
      <>
        {header}
        {statusOf(pass.error) === 403 ? (
          <Empty title="Раздел «Паспорт» закрыт">
            Его открывает основатель на вкладке «Доступ к разделам».
          </Empty>
        ) : (
          <Alert>{getErrorMessage(pass.error)}</Alert>
        )}
      </>
    );

  const today = dayjs().format("YYYY-MM-DD");
  const open = (obstacles.data?.results ?? []).filter((o) => !o.resolved_at);
  const done = (obstacles.data?.results ?? []).filter((o) => o.resolved_at);
  // Дерево помещений: дети под родителем с отступом.
  const locs = locations.data?.results ?? [];
  const tree: { id: number; kind: string; name: string; pad: number }[] = [];
  const walk = (parent: number | null, pad: number) =>
    locs
      .filter((l) => l.parent === parent)
      .forEach((l) => {
        tree.push({ ...l, pad });
        walk(l.id, pad + 1.25);
      });
  walk(null, 0);
  const kind = (o: { code: string; label: string }[], c: string) =>
    o.find((x) => x.code === c)?.label ?? c;
  const money = "contract_file" in p || "kp_file" in p;
  const fileLink = (url: string) => (
    <button
      type="button"
      className="font-semibold text-accent-line hover:underline"
      onClick={() => downloadFile(url).catch(err)}
    >
      ↓ скачать
    </button>
  );

  return (
    <>
      {header}
      <Hint
        id="passport"
        what="Анкета объекта: кто заказчик, где находится, какие сроки, контакты, какие системы ставим и что мешает работе."
        todo="Впишите в таблицу, что знаете, и нажмите «Сохранить» внизу. Пустое поле значит «пока неизвестно». Статус всегда указывайте с датой и источником."
      />
      <PassportForm
        key={pass.data?.results[0]?.id ?? 0}
        project={p}
        passport={pass.data?.results[0]}
      />

      <Section
        title={`Текущие препятствия (${open.length})`}
        action={
          canEdit && (
            <RecordCreateButton
              config={obstacleConfig}
              queries={obstacleQueries}
              fixed={fixed}
              compact
            >
              Препятствие
            </RecordCreateButton>
          )
        }
      >
        {open.map((o) => {
          const late = !!o.due_date && o.due_date < today;
          return (
            <Item
              key={o.id}
              danger={late}
              actions={
                canEdit && (
                  <>
                    <Button
                      className="min-h-8 px-2.5 text-[13px]"
                      onClick={() =>
                        updObstacle.mutate(
                          { id: o.id, data: { resolved_at: new Date().toISOString() } } as never,
                          { onError: err },
                        )
                      }
                    >
                      Снять
                    </Button>
                    <Del onClick={() => rmObstacle.mutate(o.id, { onError: err })} />
                  </>
                )
              }
            >
              <strong>{o.description}</strong>
              {o.cause && <div className="text-[13px]">Причина: {o.cause}</div>}
              {o.needed_solution && <div className="text-[13px]">Нужно: {o.needed_solution}</div>}
              <div className="text-[13px] text-muted">
                Ответственный: {o.responsible ? <UserName id={o.responsible} /> : "не назначен"} ·
                срок: {o.due_date ? d(o.due_date) : "не указан"}
                {late && <strong className="text-bad"> просрочен</strong>}
              </div>
            </Item>
          );
        })}
        {!open.length && <p className="text-muted">Препятствий нет.</p>}
        {done.length > 0 && (
          <details>
            <summary className="cursor-pointer text-[13px] text-muted">
              Снятые ({done.length})
            </summary>
            {done.map((o) => (
              <Item
                key={o.id}
                actions={
                  canEdit && (
                    <Button
                      className="min-h-8 px-2.5 text-[13px]"
                      onClick={() =>
                        updObstacle.mutate({ id: o.id, data: { resolved_at: null } } as never, {
                          onError: err,
                        })
                      }
                    >
                      Вернуть
                    </Button>
                  )
                }
              >
                <s>{o.description}</s>
                <div className="text-[13px] text-muted">
                  снято {dayjs(o.resolved_at).format("DD.MM.YYYY HH:mm")}
                  {o.resolved_by && (
                    <>
                      {" "}
                      · <UserName id={o.resolved_by} />
                    </>
                  )}
                </div>
              </Item>
            ))}
          </details>
        )}
      </Section>

      <Section
        title="Контактные лица"
        action={
          canEdit && (
            <RecordCreateButton
              config={contactConfig}
              queries={contactQueries}
              fixed={fixed}
              compact
            >
              Контакт
            </RecordCreateButton>
          )
        }
      >
        {(contacts.data?.results ?? []).map((c) => (
          <Item
            key={c.id}
            actions={canEdit && <Del onClick={() => rmContact.mutate(c.id, { onError: err })} />}
          >
            <strong>{c.name}</strong>
            {c.position && <span className="text-muted"> · {c.position}</span>}
            <div className="text-[13px]">
              {c.phone && (
                <a href={`tel:${c.phone}`} className="text-accent-line">
                  {c.phone}
                </a>
              )}
              {c.email && (
                <>
                  {" · "}
                  <a href={`mailto:${c.email}`} className="text-accent-line">
                    {c.email}
                  </a>
                </>
              )}
            </div>
            {c.note && <div className="text-[13px] text-muted">{c.note}</div>}
          </Item>
        ))}
        {!contacts.data?.results.length && <p className="text-muted">Контактов нет.</p>}
      </Section>

      <Section
        title={`Назначенная команда (${members.data?.results.length ?? 0})`}
        action={
          <Link to="../team">
            <Button className="min-h-8 px-2.5 text-[13px]">Команды →</Button>
          </Link>
        }
      >
        <div className="flex flex-wrap gap-1.5">
          {(members.data?.results ?? []).map((m) => (
            <span key={m.id} className="rounded-full bg-surface2 px-3 py-1 font-bold text-navy">
              <UserName id={m.user} />
            </span>
          ))}
        </div>
        {!members.data?.results.length && <p className="text-muted">Команда не назначена.</p>}
      </Section>

      <Section
        title="Инженерные системы"
        action={
          canEdit && (
            <RecordCreateButton
              config={objectSystemConfig}
              queries={objectSystemQueries}
              fixed={fixed}
              compact
            >
              Система
            </RecordCreateButton>
          )
        }
      >
        <div id="systems" className="scroll-mt-20" />
        {(systems.data?.results ?? []).map((s) => (
          <Item
            key={s.id}
            actions={canEdit && <Del onClick={() => rmSystem.mutate(s.id, { onError: err })} />}
          >
            <strong>{s.name}</strong>
            {s.note && <div className="text-[13px] text-muted">{s.note}</div>}
          </Item>
        ))}
        {!systems.data?.results.length && <p className="text-muted">Системы не указаны.</p>}
      </Section>

      <Section
        title="Здания, этажи, участки, зоны"
        action={
          canEdit && (
            <RecordCreateButton
              config={locationConfig(p.id)}
              queries={locationQueries}
              fixed={fixed}
              compact
            >
              Добавить
            </RecordCreateButton>
          )
        }
      >
        {tree.map((l) => (
          <Item
            key={l.id}
            pad={l.pad}
            actions={canEdit && <Del onClick={() => rmLocation.mutate(l.id, { onError: err })} />}
          >
            <span className="text-[13px] text-muted">{kind(locationKinds, l.kind)}</span>{" "}
            <strong>{l.name}</strong>
          </Item>
        ))}
        {!tree.length && <p className="text-muted">Не заполнено.</p>}
      </Section>

      <Section
        title="Документы объекта"
        action={
          canEdit && (
            <RecordCreateButton
              config={objectDocumentConfig}
              queries={objectDocumentQueries}
              fixed={fixed}
              compact
            >
              Документ
            </RecordCreateButton>
          )
        }
      >
        <div className="grid [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))] gap-4">
          {money && (
            <>
              <div className="rounded-[10px] bg-surface2 px-4 py-3">
                <div className="text-[12.5px] font-bold tracking-[0.04em] text-muted uppercase">
                  Договор
                </div>
                <div className="text-[14px]">
                  {p.contract_file ? (
                    fileLink(p.contract_file)
                  ) : (
                    <span className="text-muted">не загружен</span>
                  )}
                </div>
              </div>
              <div className="rounded-[10px] bg-surface2 px-4 py-3">
                <div className="text-[12.5px] font-bold tracking-[0.04em] text-muted uppercase">
                  КП
                </div>
                <div className="text-[14px]">
                  {p.kp_file ? (
                    fileLink(p.kp_file)
                  ) : (
                    <span className="text-muted">не загружено</span>
                  )}
                </div>
              </div>
            </>
          )}
          <div className="rounded-[10px] bg-surface2 px-4 py-3">
            <div className="text-[12.5px] font-bold tracking-[0.04em] text-muted uppercase">
              Проектирование
            </div>
            <Link to="../design" className="text-[14px] text-accent-line">
              {stages.data?.results.length
                ? `этапов с файлами: ${stages.data.results.length}`
                : "файлов нет"}
            </Link>
          </div>
        </div>
        {money && !!estimates.data?.results.length && (
          <>
            <p className="mt-3 mb-1 text-[13px] text-muted">Сметы</p>
            {estimates.data.results.map((e) => (
              <Item key={e.id} actions={e.file && fileLink(e.file)}>
                {e.name || "—"}
              </Item>
            ))}
          </>
        )}
        <p className="mt-3 mb-1 text-[13px] text-muted">Приложения и связанные документы</p>
        {(docs.data?.results ?? []).map((x) => (
          <Item
            key={x.id}
            actions={
              <>
                {x.file && fileLink(x.file)}
                {canEdit && <Del onClick={() => rmDoc.mutate(x.id, { onError: err })} />}
              </>
            }
          >
            <strong>{x.name}</strong>{" "}
            <span className="text-[13px] text-muted">
              · {kind(objectDocKinds, x.kind)} · {d(x.uploaded_at)}
            </span>
          </Item>
        ))}
        {!docs.data?.results.length && <p className="text-muted">Документов нет.</p>}
      </Section>
    </>
  );
}
