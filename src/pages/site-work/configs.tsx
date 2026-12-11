import { UserName, useEmployeeOptions } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { ProjectLink } from "@/entities/project";
import {
  blockerStatuses,
  designStages,
  designStatuses,
  siteTone,
  stageKeys,
  stageStatuses,
  taskStatuses,
  useTaskOptions,
  type Blocker,
  type DesignSection,
  type InputItem,
  type MobItem,
  type ProjectStage,
  type ProjectState,
  type Task,
} from "@/entities/site";
import { DateText, DueDate, Flag, StatusBadge, Text } from "@/shared/ui";
import type { DictionaryConfig, DictionaryField } from "@/widgets/dictionary";
import { TaskDetails } from "./ui/TaskDetails";

const yesNo = (yes: string, no: string) => [
  { code: "true", label: yes },
  { code: "false", label: no },
];

export const projectField: DictionaryField = {
  name: "project",
  label: "Объект №",
  type: "ref",
  required: true,
  placeholder: "5",
  hint: "Выбор из списка появится с подключением раздела «Объекты».",
};

const projectColumn = {
  key: "project",
  header: "Объект",
  sort: "project",
  cell: (r: { project: number | null }) => <ProjectLink id={r.project} />,
};

export const taskConfig: DictionaryConfig<Task> = {
  noun: { one: "задача", acc: "задачу" },
  editPerm: "plan.edit",
  searchPlaceholder: "Задача, система, участок",
  defaultOrdering: "due",
  formSize: "lg",
  projectFilter: true,
  period: { field: "due", label: "Срок" },
  filters: [
    { name: "status", all: "Все статусы", options: taskStatuses },
    { name: "assignee", all: "Все исполнители", useOptions: useEmployeeOptions },
    { name: "milestone", all: "Все задачи", options: yesNo("Только вехи", "Без вех") },
  ],
  emptyTitle: "Задач пока нет",
  columns: [
    {
      key: "title",
      header: "Задача",
      sort: "title",
      cell: (t) => (
        <Text
          value={(t.milestone ? "◆ " : "") + t.title}
          sub={[t.system, t.area].filter(Boolean).join(" · ")}
        />
      ),
    },
    { ...projectColumn },
    { key: "assignee", header: "Исполнитель", cell: (t) => <UserName id={t.assignee} /> },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (t) => <StatusBadge options={taskStatuses} tones={siteTone} code={t.status} />,
    },
    {
      key: "due",
      header: "Срок",
      sort: "due",
      cell: (t) => <DueDate value={t.due} done={t.status === "done" || t.status === "confirmed"} />,
    },
  ],
  details: { title: (t) => t.title, render: (t) => <TaskDetails task={t} /> },
  fields: [
    {
      name: "title",
      label: "Задача",
      required: true,
      wide: true,
      placeholder: "Согласовать трассу кабеля",
    },
    {
      ...projectField,
      required: false,
      nullable: true,
      hint: "Можно оставить пустым — задача без объекта.",
    },
    { name: "assignee", label: "Исполнитель", type: "user" },
    { name: "start", label: "Начало", type: "date" },
    { name: "due", label: "Срок", type: "date" },
    { name: "status", label: "Статус", type: "select", options: taskStatuses },
    { name: "system", label: "Система" },
    { name: "area", label: "Участок" },
    { name: "participants", label: "Участники", placeholder: "ФИО через запятую" },
    {
      name: "depends_on",
      label: "Выполняется после задачи",
      type: "lookup",
      useOptions: useTaskOptions,
    },
    { name: "source", label: "Основание" },
    {
      name: "result_source",
      label: "Подтверждение результата",
      hint: "Обязательно для статуса «Подтверждена».",
    },
    { name: "milestone", label: "Веха (ключевая точка)", type: "checkbox" },
    { name: "description", label: "Описание", type: "textarea" },
  ],
};

export const blockerConfig: DictionaryConfig<Blocker> = {
  noun: { one: "блокер", acc: "блокер" },
  editPerm: "plan.edit",
  searchPlaceholder: "Что мешает, система, участок",
  defaultOrdering: "due",
  projectFilter: true,
  filters: [{ name: "status", all: "Все", options: blockerStatuses }],
  emptyTitle: "Блокеров нет",
  columns: [
    {
      key: "title",
      header: "Что мешает",
      sort: "title",
      cell: (b) => <Text value={b.title} sub={b.need} />,
    },
    { ...projectColumn },
    { key: "resp", header: "Ответственный", cell: (b) => <UserName id={b.resp} /> },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (b) => <StatusBadge options={blockerStatuses} tones={siteTone} code={b.status} />,
    },
    {
      key: "due",
      header: "Снять до",
      sort: "due",
      cell: (b) => <DueDate value={b.due} done={b.status === "closed"} />,
    },
  ],
  fields: [
    { name: "title", label: "Что мешает", required: true, wide: true },
    projectField,
    { name: "need", label: "Что нужно для снятия", type: "textarea" },
    { name: "system", label: "Система" },
    { name: "area", label: "Участок" },
    { name: "resp", label: "Ответственный", type: "user" },
    { name: "due", label: "Снять до", type: "date" },
    { name: "status", label: "Статус", type: "select", options: blockerStatuses },
    { name: "closed_source", label: "Чем подтверждено снятие" },
  ],
};

export const stateConfig: DictionaryConfig<ProjectState> = {
  noun: { one: "состояние объекта", acc: "состояние объекта" },
  editPerm: "plan.edit",
  deletePerm: "",
  searchPlaceholder: "Этап, участок",
  defaultOrdering: "-updated_at",
  projectFilter: true,
  emptyTitle: "Состояние работ ещё не заполнено",
  columns: [
    { ...projectColumn },
    { key: "stage", header: "Этап / участок", cell: (s) => <Text value={s.stage} sub={s.area} /> },
    {
      key: "stopped_at",
      header: "Остановились на",
      cell: (s) => <Text value={s.stopped_at} sub={s.reason} />,
    },
    {
      key: "next_step",
      header: "Следующий шаг",
      cell: (s) => <Text value={s.next_step} sub={s.need} />,
    },
    { key: "resp", header: "Ответственный", cell: (s) => <UserName id={s.resp} /> },
    { key: "due", header: "Срок", sort: "due", cell: (s) => <DueDate value={s.due} /> },
    {
      key: "updated_at",
      header: "Обновлено",
      sort: "updated_at",
      cell: (s) => <DateText value={s.updated_at} time />,
    },
  ],
  fields: [
    { ...projectField, hint: "Одна запись на объект." },
    { name: "stage", label: "Этап" },
    { name: "area", label: "Участок" },
    { name: "last_done", label: "Что сделано последним", wide: true },
    { name: "stopped_at", label: "На чём остановились", wide: true },
    { name: "reason", label: "Причина остановки", wide: true },
    { name: "next_step", label: "Следующий шаг", wide: true },
    { name: "need", label: "Что нужно для продолжения", wide: true },
    { name: "resp", label: "Ответственный", type: "user" },
    { name: "due", label: "Срок", type: "date" },
    { name: "source", label: "Источник сведений" },
  ],
};

export const stageConfig: DictionaryConfig<ProjectStage> = {
  noun: { one: "этап", acc: "этап" },
  editPerm: "projects.edit",
  searchPlaceholder: "Заметка",
  projectFilter: true,
  filters: [
    { name: "key", all: "Все этапы", options: stageKeys },
    { name: "status", all: "Все статусы", options: stageStatuses },
  ],
  emptyTitle: "Этапы объекта не заведены",
  columns: [
    { ...projectColumn },
    { key: "key", header: "Этап", sort: "key", cell: (s) => labelOf(stageKeys, s.key) },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (s) => <StatusBadge options={stageStatuses} tones={siteTone} code={s.status} />,
    },
    { key: "note", header: "Заметка", cell: (s) => s.note || "—" },
  ],
  fields: [
    projectField,
    { name: "key", label: "Этап", type: "select", options: stageKeys, required: true },
    { name: "status", label: "Статус", type: "select", options: stageStatuses },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
};

export const inputConfig: DictionaryConfig<InputItem> = {
  noun: { one: "исходные данные", acc: "исходные данные" },
  editPerm: "projects.edit",
  searchPlaceholder: "Что нужно, кто предоставляет",
  defaultOrdering: "due",
  formSize: "lg",
  projectFilter: true,
  filters: [
    { name: "received", all: "Получение: все", options: yesNo("Получены", "Не получены") },
    { name: "sufficient", all: "Достаточность: все", options: yesNo("Достаточно", "Недостаточно") },
  ],
  emptyTitle: "Исходных данных пока нет",
  columns: [
    {
      key: "title",
      header: "Что нужно",
      sort: "title",
      cell: (i) => <Text value={i.title} sub={i.system} />,
    },
    { ...projectColumn },
    { key: "provider", header: "Кто предоставляет", cell: (i) => i.provider || "—" },
    {
      key: "received",
      header: "Получены",
      sort: "received",
      cell: (i) =>
        i.received ? <DateText value={i.received_on} /> : <Flag on={false} label="Получены" />,
    },
    {
      key: "sufficient",
      header: "Достаточно",
      cell: (i) => (
        <Text value={i.sufficient ? "Да" : "Нет"} sub={i.sufficient ? null : i.missing} />
      ),
    },
    {
      key: "due",
      header: "Нужно к",
      sort: "due",
      cell: (i) => <DueDate value={i.due} done={i.received} />,
    },
  ],
  fields: [
    { name: "title", label: "Что нужно", required: true, wide: true },
    projectField,
    { name: "system", label: "Система" },
    { name: "provider", label: "Кто предоставляет" },
    { name: "responsible", label: "Ответственный", type: "user" },
    { name: "due", label: "Нужно к", type: "date" },
    { name: "version", label: "Версия" },
    { name: "received", label: "Получены", type: "checkbox" },
    { name: "received_on", label: "Дата получения", type: "date" },
    { name: "sufficient", label: "Данных достаточно", type: "checkbox" },
    { name: "missing", label: "Чего не хватает" },
    { name: "source", label: "Источник" },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
};

export const mobConfig: DictionaryConfig<MobItem> = {
  noun: { one: "пункт мобилизации", acc: "пункт мобилизации" },
  editPerm: "plan.edit",
  searchPlaceholder: "Пункт",
  defaultOrdering: "due",
  projectFilter: true,
  filters: [
    { name: "done", all: "Выполнение: все", options: yesNo("Выполнены", "Не выполнены") },
    { name: "excluded", all: "Все пункты", options: yesNo("Исключённые", "Действующие") },
  ],
  emptyTitle: "Пунктов мобилизации пока нет",
  columns: [
    {
      key: "title",
      header: "Пункт",
      sort: "title",
      cell: (m) => (
        <Text value={m.title} sub={m.excluded ? `Исключён: ${m.exclude_basis || "—"}` : m.remark} />
      ),
    },
    { ...projectColumn },
    { key: "resp", header: "Ответственный", cell: (m) => <UserName id={m.resp} /> },
    {
      key: "done",
      header: "Выполнен",
      sort: "done",
      cell: (m) =>
        m.done ? <DateText value={m.done_at} time /> : <Flag on={false} label="Выполнен" />,
    },
    {
      key: "due",
      header: "Срок",
      sort: "due",
      cell: (m) => <DueDate value={m.due} done={m.done || m.excluded} />,
    },
  ],
  fields: [
    {
      name: "title",
      label: "Пункт",
      required: true,
      wide: true,
      placeholder: "Пропуска на объект",
    },
    projectField,
    { name: "resp", label: "Ответственный", type: "user" },
    { name: "due", label: "Срок", type: "date" },
    { name: "done", label: "Выполнен", type: "checkbox" },
    { name: "source", label: "Подтверждение" },
    { name: "excluded", label: "Исключён (не требуется)", type: "checkbox" },
    { name: "exclude_basis", label: "Основание исключения" },
    { name: "remark", label: "Заметка", type: "textarea" },
  ],
};

export const designConfig: DictionaryConfig<DesignSection> = {
  noun: { one: "раздел проекта", acc: "раздел проекта" },
  editPerm: "design.edit",
  searchPlaceholder: "Раздел, шифр",
  formSize: "lg",
  projectFilter: true,
  filters: [
    { name: "stage", all: "Все стадии", options: designStages },
    { name: "status", all: "Все статусы", options: designStatuses },
    { name: "is_current", all: "Все версии", options: yesNo("Актуальные", "Устаревшие") },
  ],
  emptyTitle: "Разделов проекта пока нет",
  columns: [
    {
      key: "name",
      header: "Раздел",
      sort: "name",
      cell: (d) => (
        <Text
          value={d.name}
          sub={[d.code, d.version && `версия ${d.version}`].filter(Boolean).join(" · ")}
        />
      ),
    },
    { ...projectColumn },
    { key: "stage", header: "Стадия", sort: "stage", cell: (d) => labelOf(designStages, d.stage) },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (d) => <StatusBadge options={designStatuses} tones={siteTone} code={d.status} />,
    },
    { key: "designer", header: "Проектировщик", cell: (d) => <UserName id={d.designer} /> },
    {
      key: "due",
      header: "Срок",
      sort: "due",
      cell: (d) => <DueDate value={d.due} done={d.status === "done"} />,
    },
  ],
  fields: [
    { name: "name", label: "Раздел", required: true, placeholder: "СКС" },
    projectField,
    { name: "code", label: "Шифр" },
    { name: "version", label: "Версия" },
    { name: "stage", label: "Стадия", type: "select", options: designStages },
    { name: "status", label: "Статус", type: "select", options: designStatuses },
    { name: "designer", label: "Проектировщик", type: "user" },
    { name: "reviewer", label: "Проверяющий", type: "user" },
    { name: "due", label: "Срок", type: "date" },
    { name: "labor", label: "Трудоёмкость, чел.-ч", type: "decimal" },
    { name: "handed_on", label: "Передан заказчику", type: "date" },
    { name: "approval", label: "Согласование" },
    { name: "review_result", label: "Результат проверки", wide: true },
    { name: "composition", label: "Состав", type: "textarea" },
    { name: "changes", label: "Изменения", type: "textarea" },
    { name: "is_current", label: "Актуальная версия", type: "checkbox" },
    { name: "note", label: "Заметка", type: "textarea" },
  ],
};
