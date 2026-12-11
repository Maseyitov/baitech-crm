import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import {
  accessSections,
  designFileStages,
  locationKinds,
  objectDocKinds,
  passportStatuses,
  useLocationOptions,
  type DesignStageFiles,
  type ObjectContact,
  type ObjectDocument,
  type ObjectLocation,
  type ObjectObstacle,
  type ObjectPassport,
  type ObjectSystem,
  type ProjectAccess,
  type ProjectEstimate,
  type ProjectMember,
} from "@/entities/project";
import { Badge, DateText, DueDate, InfoList, Text } from "@/shared/ui";
import type { DictionaryConfig } from "@/widgets/dictionary";
import { FileRecord } from "./ui/FileRecord";
import { LocationParent } from "./ui/LocationParent";

/* Списки внутри карточки объекта: project подставляется из карточки (fixed). */

const hasFile = (url: string | null) =>
  url ? <Badge tone="ok">Есть</Badge> : <span className="text-muted">Нет</span>;

export const memberConfig: DictionaryConfig<ProjectMember> = {
  noun: { one: "участник", acc: "участника" },
  // Участников только добавляют и убирают; изменять нечего.
  createPerm: "mobilization.edit",
  deletePerm: "mobilization.edit",
  defaultOrdering: "-added_at",
  emptyTitle: "Участников пока нет",
  columns: [
    { key: "user", header: "Сотрудник", cell: (m) => <UserName id={m.user} /> },
    {
      key: "added_at",
      header: "Добавлен",
      sort: "added_at",
      cell: (m) => <DateText value={m.added_at} time />,
    },
    { key: "added_by", header: "Кто добавил", cell: (m) => <UserName id={m.added_by} /> },
  ],
  fields: [
    {
      name: "user",
      label: "Сотрудник",
      type: "user",
      required: true,
      hint: "Участник видит объект и его чат. Одного человека нельзя добавить дважды.",
    },
  ],
};

export const accessConfig: DictionaryConfig<ProjectAccess> = {
  noun: { one: "доступ", acc: "доступ" },
  createPerm: "access.manage",
  deletePerm: "access.manage",
  defaultOrdering: "-granted_at",
  filters: [{ name: "section", all: "Все разделы", options: accessSections }],
  emptyTitle: "Разделы никому не открыты",
  columns: [
    { key: "user", header: "Сотрудник", cell: (a) => <UserName id={a.user} /> },
    {
      key: "section",
      header: "Раздел",
      sort: "section",
      cell: (a) => <Badge tone="info">{labelOf(accessSections, a.section)}</Badge>,
    },
    {
      key: "granted_at",
      header: "Открыт",
      sort: "granted_at",
      cell: (a) => <DateText value={a.granted_at} time />,
    },
    { key: "granted_by", header: "Кто открыл", cell: (a) => <UserName id={a.granted_by} /> },
  ],
  fields: [
    { name: "user", label: "Сотрудник", type: "user", required: true },
    { name: "section", label: "Раздел", type: "select", options: accessSections, required: true },
  ],
};

export const estimateConfig: DictionaryConfig<ProjectEstimate> = {
  noun: { one: "смета", acc: "смету" },
  editPerm: "projects.edit",
  searchPlaceholder: "Название сметы",
  defaultOrdering: "-uploaded_at",
  emptyTitle: "Смет пока нет",
  columns: [
    { key: "name", header: "Смета", sort: "name", cell: (e) => <Text value={e.name} /> },
    { key: "file", header: "Файл", cell: (e) => hasFile(e.file) },
    {
      key: "uploaded_at",
      header: "Загружена",
      sort: "uploaded_at",
      cell: (e) => <DateText value={e.uploaded_at} time />,
    },
    { key: "uploaded_by", header: "Загрузил", cell: (e) => <UserName id={e.uploaded_by} /> },
  ],
  details: {
    title: (e) => e.name,
    render: (e) => (
      <FileRecord
        resource="project-estimates"
        item={{ ...e }}
        files={[{ field: "file" }]}
        editPerm="projects.edit"
      />
    ),
  },
  fields: [
    {
      name: "name",
      label: "Название",
      required: true,
      wide: true,
      hint: "Файл загружается в карточке сметы после сохранения.",
    },
  ],
};

export const designStageConfig: DictionaryConfig<DesignStageFiles> = {
  noun: { one: "стадия проекта", acc: "стадию проекта" },
  editPerm: "design.edit",
  filters: [{ name: "stage", all: "Все стадии", options: designFileStages }],
  emptyTitle: "Чертежей по стадиям пока нет",
  columns: [
    {
      key: "stage",
      header: "Стадия",
      sort: "stage",
      cell: (d) => labelOf(designFileStages, d.stage),
    },
    { key: "pdf_file", header: "PDF", cell: (d) => hasFile(d.pdf_file) },
    { key: "dwg_file", header: "DWG", cell: (d) => hasFile(d.dwg_file) },
    {
      key: "updated_at",
      header: "Обновлено",
      sort: "updated_at",
      cell: (d) => <DateText value={d.updated_at} time />,
    },
    { key: "updated_by", header: "Кто", cell: (d) => <UserName id={d.updated_by} /> },
  ],
  details: {
    title: (d) => `Стадия «${labelOf(designFileStages, d.stage)}»`,
    render: (d) => (
      <FileRecord
        resource="design-stages"
        item={{ ...d }}
        editPerm="design.edit"
        files={[
          { field: "pdf_file", label: "PDF", accept: ".pdf,application/pdf" },
          { field: "dwg_file", label: "DWG", accept: ".dwg" },
        ]}
      />
    ),
  },
  fields: [
    {
      name: "stage",
      label: "Стадия",
      type: "select",
      options: designFileStages,
      required: true,
      hint: "PDF и DWG загружаются в карточке стадии после сохранения.",
    },
  ],
};

export const passportConfig: DictionaryConfig<ObjectPassport> = {
  noun: { one: "паспорт", acc: "паспорт объекта" },
  editPerm: "passport.edit",
  formSize: "lg",
  columns: [],
  fields: [
    { name: "customer", label: "Заказчик", required: true },
    { name: "address", label: "Адрес" },
    { name: "program", label: "Программа" },
    { name: "general_contractor", label: "Генеральный подрядчик" },
    { name: "design_org", label: "Проектная организация" },
    { name: "ppr_contractor", label: "Исполнитель ППР" },
    { name: "fire_class", label: "Класс функциональной пожарной опасности", wide: true },
    { name: "composition", label: "Состав объекта", type: "textarea" },
    { name: "floors", label: "Этажность" },
    { name: "room_heights", label: "Высота помещений" },
    { name: "lowcurrent_rooms", label: "Помещения слаботочных систем" },
    { name: "climate", label: "Климатические условия" },
    { name: "manager", label: "Руководитель", type: "user" },
    { name: "planned_start", label: "Начало по плану", type: "date" },
    { name: "planned_end", label: "Окончание по плану", type: "date" },
    { name: "actual_start", label: "Начало фактически", type: "date" },
    { name: "actual_end", label: "Окончание фактически", type: "date" },
    { name: "status", label: "Статус", type: "select", options: passportStatuses },
    { name: "status_date", label: "Дата статуса", type: "date" },
    { name: "status_source", label: "Источник статуса", wide: true },
  ],
};

export const contactConfig: DictionaryConfig<ObjectContact> = {
  noun: { one: "контакт", acc: "контакт" },
  editPerm: "passport.edit",
  searchPlaceholder: "Имя, должность, телефон, почта",
  defaultOrdering: "name",
  emptyTitle: "Контактов пока нет",
  columns: [
    {
      key: "name",
      header: "Имя",
      sort: "name",
      cell: (c) => <Text value={c.name} sub={c.position} />,
    },
    {
      key: "phone",
      header: "Телефон",
      cell: (c) =>
        c.phone ? (
          <a
            href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}
            className="whitespace-nowrap text-navy hover:text-green"
            onClick={(e) => e.stopPropagation()}
          >
            {c.phone}
          </a>
        ) : (
          "—"
        ),
    },
    {
      key: "email",
      header: "Почта",
      cell: (c) =>
        c.email ? (
          <a
            href={`mailto:${c.email}`}
            className="text-navy hover:text-green"
            onClick={(e) => e.stopPropagation()}
          >
            {c.email}
          </a>
        ) : (
          "—"
        ),
    },
    { key: "note", header: "Заметка", cell: (c) => c.note || "—" },
  ],
  fields: [
    { name: "name", label: "Имя", required: true },
    { name: "position", label: "Должность / сторона" },
    { name: "phone", label: "Телефон", placeholder: "+996 555 123 456" },
    { name: "email", label: "Почта" },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
};

export const objectSystemConfig: DictionaryConfig<ObjectSystem> = {
  noun: { one: "система", acc: "систему" },
  editPerm: "passport.edit",
  searchPlaceholder: "Система",
  defaultOrdering: "name",
  emptyTitle: "Систем пока нет",
  columns: [
    { key: "name", header: "Система", sort: "name", cell: (s) => <Text value={s.name} /> },
    { key: "note", header: "Заметка", cell: (s) => s.note || "—" },
  ],
  fields: [
    { name: "name", label: "Система", required: true, placeholder: "Видеонаблюдение" },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
};

export const locationConfig = (project: number): DictionaryConfig<ObjectLocation> => ({
  noun: { one: "помещение", acc: "помещение" },
  editPerm: "passport.edit",
  searchPlaceholder: "Название",
  defaultOrdering: "name",
  filters: [{ name: "kind", all: "Все уровни", options: locationKinds }],
  emptyTitle: "Помещений пока нет",
  columns: [
    { key: "name", header: "Название", sort: "name", cell: (l) => <Text value={l.name} /> },
    { key: "kind", header: "Уровень", sort: "kind", cell: (l) => labelOf(locationKinds, l.kind) },
    {
      key: "parent",
      header: "Входит в",
      cell: (l) => <LocationParent project={project} id={l.parent} />,
    },
  ],
  fields: [
    { name: "kind", label: "Уровень", type: "select", options: locationKinds, required: true },
    { name: "name", label: "Название", required: true, placeholder: "2 этаж" },
    {
      name: "parent",
      label: "Входит в",
      type: "lookup",
      useOptions: () => useLocationOptions(project),
      hint: "Здание → этаж → участок / зона.",
    },
  ],
});

export const obstacleConfig: DictionaryConfig<ObjectObstacle> = {
  noun: { one: "препятствие", acc: "препятствие" },
  editPerm: "passport.edit",
  searchPlaceholder: "Описание, причина, решение",
  defaultOrdering: "due_date",
  formSize: "lg",
  emptyTitle: "Препятствий нет",
  columns: [
    {
      key: "description",
      header: "Что мешает",
      cell: (o) => <Text value={o.description} sub={o.cause} />,
    },
    { key: "needed_solution", header: "Нужное решение", cell: (o) => o.needed_solution || "—" },
    { key: "responsible", header: "Ответственный", cell: (o) => <UserName id={o.responsible} /> },
    {
      key: "resolved_at",
      header: "Статус",
      sort: "resolved_at",
      cell: (o) =>
        o.resolved_at ? (
          <span className="whitespace-nowrap">
            <Badge tone="ok">Снято</Badge> <DateText value={o.resolved_at} />
          </span>
        ) : (
          <Badge tone="bad">Открыто</Badge>
        ),
    },
    {
      key: "due_date",
      header: "Срок",
      sort: "due_date",
      cell: (o) => <DueDate value={o.due_date} done={!!o.resolved_at} />,
    },
  ],
  fields: [
    { name: "description", label: "Что мешает", type: "textarea", required: true, wide: true },
    { name: "cause", label: "Причина", wide: true },
    { name: "needed_solution", label: "Необходимое решение", wide: true },
    { name: "responsible", label: "Ответственный", type: "user" },
    { name: "due_date", label: "Срок", type: "date" },
    {
      name: "resolved_at",
      label: "Снято",
      type: "datetime",
      hint: "Заполните, когда препятствие устранено.",
    },
  ],
};

export const objectDocumentConfig: DictionaryConfig<ObjectDocument> = {
  noun: { one: "документ", acc: "документ" },
  editPerm: "passport.edit",
  searchPlaceholder: "Название",
  defaultOrdering: "-uploaded_at",
  filters: [{ name: "kind", all: "Все виды", options: objectDocKinds }],
  emptyTitle: "Документов паспорта пока нет",
  columns: [
    {
      key: "name",
      header: "Документ",
      sort: "name",
      cell: (d) => <Text value={d.name} sub={labelOf(objectDocKinds, d.kind)} />,
    },
    { key: "file", header: "Файл", cell: (d) => hasFile(d.file) },
    {
      key: "uploaded_at",
      header: "Загружен",
      sort: "uploaded_at",
      cell: (d) => <DateText value={d.uploaded_at} time />,
    },
    { key: "uploaded_by", header: "Загрузил", cell: (d) => <UserName id={d.uploaded_by} /> },
  ],
  details: {
    title: (d) => d.name,
    render: (d) => (
      <FileRecord
        resource="object-documents"
        item={{ ...d }}
        files={[{ field: "file" }]}
        editPerm="passport.edit"
      >
        <InfoList items={[["Вид", labelOf(objectDocKinds, d.kind)]]} />
      </FileRecord>
    ),
  },
  fields: [
    {
      name: "kind",
      label: "Вид",
      type: "select",
      options: objectDocKinds,
      required: true,
      hint: "Приложения к договору видны только с правом finance.view.",
    },
    {
      name: "name",
      label: "Название",
      required: true,
      hint: "Файл загружается в карточке документа после сохранения.",
    },
  ],
};
