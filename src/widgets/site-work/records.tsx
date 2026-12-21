import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { ProjectLink, useObjectSystemOptions } from "@/entities/project";
import {
  docDirections,
  docKinds,
  docStatuses,
  ptoKinds,
  ptoStatuses,
  remarkStatuses,
  siteTone,
  systemStatuses,
  type MaterialUse,
  type ProjectComment,
  type ProjectDocument,
  type ProjectEvent,
  type PtoItem,
  type Remark,
  type SystemProgress,
} from "@/entities/site";
import { RequestName, useRequestOptions } from "@/entities/supply";
import { formatQty } from "@/shared/lib/qty";
import { Badge, DateText, DueDate, StatusBadge, Text } from "@/shared/ui";
import type { DictionaryConfig } from "@/widgets/dictionary";
import { projectField } from "./configs";
import { DocumentDetails, PtoDetails } from "./ui/DocumentDetails";
import { Percent } from "./ui/Percent";
import { SystemName } from "./ui/SystemName";

export const remarkConfig: DictionaryConfig<Remark> = {
  pick: "remark",
  noun: { one: "замечание", acc: "замечание" },
  // Записать замечание может любой с доступом к объектам; разбирают и закрывают — с trials.check.
  createPerm: "projects.view",
  editPerm: "trials.check",
  searchPlaceholder: "Текст, система, участок",
  defaultOrdering: "-created_at",
  projectFilter: true,
  filters: [{ name: "status", all: "Все статусы", options: remarkStatuses }],
  emptyTitle: "Замечаний нет",
  columns: [
    {
      key: "text",
      header: "Замечание",
      cell: (r) => <Text value={r.text} sub={[r.system, r.area].filter(Boolean).join(" · ")} />,
    },
    {
      key: "project",
      header: "Объект",
      sort: "project",
      cell: (r) => <ProjectLink id={r.project} />,
    },
    { key: "author", header: "Автор", cell: (r) => <UserName id={r.author} /> },
    { key: "executor", header: "Исполнитель", cell: (r) => <UserName id={r.executor} /> },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (r) => <StatusBadge options={remarkStatuses} tones={siteTone} code={r.status} />,
    },
    {
      key: "due",
      header: "Срок",
      sort: "due",
      cell: (r) => <DueDate value={r.due} done={r.status === "fixed" || r.status === "closed"} />,
    },
  ],
  fields: [
    { name: "text", label: "Замечание", type: "textarea", required: true, wide: true },
    projectField,
    { name: "system", label: "Система" },
    { name: "area", label: "Участок" },
    { name: "link", label: "Ссылка (фото, документ)" },
    { name: "executor", label: "Исполнитель", type: "user" },
    { name: "due", label: "Срок", type: "date" },
    { name: "status", label: "Статус", type: "select", options: remarkStatuses },
    { name: "reply", label: "Ответ исполнителя", type: "textarea" },
    { name: "fix_source", label: "Подтверждение исправления" },
    { name: "checked_by", label: "Проверил", type: "user" },
  ],
};

export const commentConfig: DictionaryConfig<ProjectComment> = {
  noun: { one: "комментарий", acc: "комментарий" },
  // Комментарии только добавляются: менять и удалять их нельзя.
  createPerm: "projects.view",
  searchPlaceholder: "Текст",
  defaultOrdering: "-created_at",
  projectFilter: true,
  emptyTitle: "Комментариев пока нет",
  columns: [
    {
      key: "created_at",
      header: "Когда",
      sort: "created_at",
      cell: (c) => <DateText value={c.created_at} time />,
    },
    {
      key: "project",
      header: "Объект",
      sort: "project",
      cell: (c) => <ProjectLink id={c.project} />,
    },
    { key: "author", header: "Автор", cell: (c) => <UserName id={c.author} /> },
    {
      key: "text",
      header: "Комментарий",
      cell: (c) => <span className="whitespace-pre-line">{c.text}</span>,
    },
  ],
  fields: [
    projectField,
    { name: "text", label: "Комментарий", type: "textarea", required: true, wide: true },
  ],
};

export const projectEventConfig: DictionaryConfig<ProjectEvent> = {
  noun: { one: "событие", acc: "событие" },
  fields: [],
  searchPlaceholder: "Текст события",
  defaultOrdering: "-at",
  projectFilter: true,
  filters: [
    {
      name: "money",
      all: "Все события",
      options: [
        { code: "true", label: "Денежные" },
        { code: "false", label: "Остальные" },
      ],
    },
  ],
  emptyTitle: "Событий пока нет",
  columns: [
    { key: "at", header: "Когда", sort: "at", cell: (e) => <DateText value={e.at} time /> },
    {
      key: "project",
      header: "Объект",
      sort: "project",
      cell: (e) => <ProjectLink id={e.project} />,
    },
    { key: "user", header: "Кто", cell: (e) => <UserName id={e.user} /> },
    {
      key: "text",
      header: "Событие",
      cell: (e) => (
        <span>
          {e.money && (
            <span className="mr-2">
              <Badge tone="warn">Деньги</Badge>
            </span>
          )}
          {e.text}
        </span>
      ),
    },
  ],
};

export const documentConfig: DictionaryConfig<ProjectDocument> = {
  pick: "document",
  noun: { one: "документ", acc: "документ" },
  editPerm: "projects.edit",
  searchPlaceholder: "Название, номер, кому",
  defaultOrdering: "-uploaded_at",
  formSize: "lg",
  projectFilter: true,
  period: { field: "doc_date", label: "Дата документа" },
  filters: [
    { name: "kind", all: "Все виды", options: docKinds },
    { name: "direction", all: "Все направления", options: docDirections },
    { name: "status", all: "Все статусы", options: docStatuses },
  ],
  emptyTitle: "Документов пока нет",
  columns: [
    {
      key: "title",
      header: "Документ",
      sort: "title",
      cell: (d) => (
        <Text
          value={d.title}
          sub={[labelOf(docKinds, d.kind), d.number && `№${d.number}`, d.is_fin && "финансовый"]
            .filter(Boolean)
            .join(" · ")}
        />
      ),
    },
    {
      key: "project",
      header: "Объект",
      sort: "project",
      cell: (d) => <ProjectLink id={d.project} />,
    },
    { key: "direction", header: "Направление", cell: (d) => labelOf(docDirections, d.direction) },
    {
      key: "doc_date",
      header: "Дата",
      sort: "doc_date",
      cell: (d) => <DateText value={d.doc_date} />,
    },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (d) => <StatusBadge options={docStatuses} tones={siteTone} code={d.status} />,
    },
    {
      key: "file",
      header: "Файл",
      cell: (d) => (d.file ? "Есть" : <span className="text-muted">Нет</span>),
    },
  ],
  details: { title: (d) => d.title, render: (d) => <DocumentDetails doc={d} /> },
  fields: [
    { name: "title", label: "Название", required: true, wide: true },
    projectField,
    { name: "kind", label: "Вид", type: "select", options: docKinds },
    { name: "direction", label: "Направление", type: "select", options: docDirections },
    { name: "status", label: "Статус", type: "select", options: docStatuses },
    { name: "number", label: "Номер" },
    { name: "doc_date", label: "Дата документа", type: "date" },
    { name: "recipient", label: "Кому / от кого" },
    { name: "method", label: "Способ отправки", placeholder: "Нарочно, почта, ЭДО" },
    { name: "receipt_source", label: "Подтверждение получения" },
    { name: "reply_due", label: "Ответ до", type: "date" },
    { name: "system", label: "Система" },
    { name: "version", label: "Версия" },
    { name: "responsible", label: "Ответственный", type: "user" },
    { name: "signers", label: "Подписанты" },
    { name: "sign_checked_by", label: "Подписи проверил" },
    { name: "sign_basis", label: "Основание полномочий", wide: true },
    { name: "is_fin", label: "Финансовый документ", type: "checkbox", perm: "fin.docs" },
  ],
};

export const ptoConfig: DictionaryConfig<PtoItem> = {
  pick: "pto",
  noun: { one: "документ ПТО", acc: "документ ПТО" },
  editPerm: "passport.edit",
  searchPlaceholder: "Название, система",
  formSize: "lg",
  projectFilter: true,
  filters: [
    { name: "kind", all: "Все виды", options: ptoKinds },
    { name: "status", all: "Все статусы", options: ptoStatuses },
  ],
  emptyTitle: "Исполнительной документации пока нет",
  columns: [
    {
      key: "title",
      header: "Документ",
      sort: "title",
      cell: (p) => (
        <Text
          value={p.title}
          sub={[labelOf(ptoKinds, p.kind), p.system].filter(Boolean).join(" · ")}
        />
      ),
    },
    {
      key: "project",
      header: "Объект",
      sort: "project",
      cell: (p) => <ProjectLink id={p.project} />,
    },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (p) => <StatusBadge options={ptoStatuses} tones={siteTone} code={p.status} />,
    },
    {
      key: "handed_on",
      header: "Передан",
      sort: "handed_on",
      cell: (p) => <DateText value={p.handed_on} />,
    },
    {
      key: "accepted_on",
      header: "Принят",
      sort: "accepted_on",
      cell: (p) => <DateText value={p.accepted_on} />,
    },
    {
      key: "file",
      header: "Файл",
      cell: (p) => (p.file ? "Есть" : <span className="text-muted">Нет</span>),
    },
  ],
  details: { title: (p) => p.title, render: (p) => <PtoDetails item={p} /> },
  fields: [
    {
      name: "title",
      label: "Название",
      required: true,
      wide: true,
      placeholder: "Исполнительная схема СКС, 2 этаж",
    },
    projectField,
    { name: "kind", label: "Вид", type: "select", options: ptoKinds },
    { name: "status", label: "Статус", type: "select", options: ptoStatuses },
    { name: "system", label: "Система" },
    { name: "ready_on", label: "Готов", type: "date" },
    { name: "ready_source", label: "Готов — подтверждение" },
    { name: "handed_on", label: "Передан", type: "date" },
    { name: "handed_source", label: "Передан — подтверждение" },
    { name: "accepted_on", label: "Принят", type: "date" },
    { name: "accepted_source", label: "Принят — подтверждение" },
    { name: "remarks", label: "Замечания заказчика", type: "textarea" },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
};

export const systemProgressConfig: DictionaryConfig<SystemProgress> = {
  noun: { one: "готовность системы", acc: "готовность системы" },
  editPerm: "projects.edit",
  deletePerm: "",
  defaultOrdering: "system",
  filters: [{ name: "status", all: "Все статусы", options: systemStatuses }],
  emptyTitle: "Готовность систем пока не отмечена",
  columns: [
    { key: "system", header: "Система", sort: "system", cell: (s) => <SystemName id={s.system} /> },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (s) => <StatusBadge options={systemStatuses} tones={siteTone} code={s.status} />,
    },
    {
      key: "progress",
      header: "Готовность",
      sort: "progress",
      cell: (s) => <Percent value={s.progress} />,
    },
    {
      key: "weight",
      header: "Вес",
      sort: "weight",
      className: "text-right tabular-nums",
      cell: (s) => s.weight,
    },
  ],
  fields: [
    {
      name: "system",
      label: "Система",
      type: "lookup",
      useOptions: () => useObjectSystemOptions(),
      required: true,
      hint: "Инженерная система из паспорта объекта.",
    },
    { name: "status", label: "Статус", type: "select", options: systemStatuses },
    { name: "progress", label: "Готовность, %", type: "int", placeholder: "0–100" },
    { name: "weight", label: "Вес в общей готовности", type: "int" },
  ],
};

export const materialUseConfig: DictionaryConfig<MaterialUse> = {
  noun: { one: "списание", acc: "списание" },
  editPerm: "supply.edit",
  searchPlaceholder: "Заметка",
  defaultOrdering: "-used_on",
  period: { field: "used_on", label: "Дата" },
  filters: [{ name: "request", all: "Все заявки", useOptions: useRequestOptions }],
  emptyTitle: "Списаний пока нет",
  columns: [
    {
      key: "used_on",
      header: "Дата",
      sort: "used_on",
      cell: (m) => <DateText value={m.used_on} />,
    },
    {
      key: "request",
      header: "Заявка",
      sort: "request",
      cell: (m) => <RequestName id={m.request} />,
    },
    {
      key: "quantity",
      header: "Количество",
      sort: "quantity",
      className: "text-right tabular-nums",
      cell: (m) => formatQty(m.quantity),
    },
    { key: "created_by", header: "Списал", cell: (m) => <UserName id={m.created_by} /> },
    { key: "note", header: "Заметка", cell: (m) => m.note || "—" },
  ],
  fields: [
    {
      name: "request",
      label: "Заявка",
      type: "lookup",
      required: true,
      useOptions: useRequestOptions,
    },
    { name: "quantity", label: "Количество", type: "decimal", required: true },
    { name: "used_on", label: "Дата", type: "date" },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
};
