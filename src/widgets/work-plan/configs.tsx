import { CrewLink, useCrewOptions } from "@/entities/crew";
import { UserName, useEmployeeOptions } from "@/entities/employee";
import {
  planEventKinds,
  planStatuses,
  planTone,
  trialResults,
  trialTone,
  usePlanItemOptions,
  type PlanEvent,
  type PlanItem,
  type TrialCheck,
} from "@/entities/plan";
import { ProjectLink, useProjectOptions } from "@/entities/project";
import { Badge, DateText, DueDate, Money, StatusBadge, Text } from "@/shared/ui";
import type { DictionaryConfig } from "@/widgets/dictionary";
import { labelOf } from "@/entities/meta";
import { PlanItemDetails } from "./ui/PlanItemDetails";
import { Progress } from "./ui/Progress";
import { PlanItemName } from "./ui/PlanItemName";

export const planItemConfig: DictionaryConfig<PlanItem> = {
  noun: { one: "работа", acc: "работу" },
  // Менять может и ответственный своей команды — это проверит сервер; кнопки показываем с plan.edit.
  editPerm: "plan.edit",
  searchPlaceholder: "Название работы",
  defaultOrdering: "position",
  formSize: "lg",
  projectFilter: true,
  filters: [
    { name: "status", all: "Все статусы", options: planStatuses },
    { name: "crew", all: "Все команды", useOptions: useCrewOptions },
    { name: "assignee", all: "Все исполнители", useOptions: useEmployeeOptions },
  ],
  emptyTitle: "Работ в плане пока нет",
  columns: [
    {
      key: "position",
      header: "№",
      sort: "position",
      className: "w-px tabular-nums text-muted",
      cell: (i) => i.position ?? "—",
    },
    {
      key: "title",
      header: "Работа",
      sort: "title",
      cell: (i) => <Text value={i.title} sub={[i.stage, i.details].filter(Boolean).join(" · ")} />,
    },
    {
      key: "project",
      header: "Объект",
      sort: "project",
      cell: (i) => <ProjectLink id={i.project} />,
    },
    {
      key: "executor",
      header: "Исполнитель",
      cell: (i) => (
        <div className="min-w-0">
          {i.executor ||
            (i.assignee ? (
              <UserName id={i.assignee} />
            ) : (
              !i.crew && <span className="text-muted">—</span>
            ))}
          {i.crew && !i.executor && (
            <div className="text-[12.5px]">
              <CrewLink id={i.crew} />
            </div>
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Статус",
      sort: "status",
      cell: (i) => <StatusBadge options={planStatuses} tones={planTone} code={i.status} />,
    },
    { key: "progress", header: "Объём", cell: (i) => <Progress item={i} /> },
    {
      key: "rate",
      header: "Расценка",
      sort: "rate",
      perm: "finance.view",
      className: "text-right",
      cell: (i) => <Money value={i.rate} />,
    },
    {
      key: "due_date",
      header: "Срок",
      sort: "due_date",
      cell: (i) => <DueDate value={i.due_date} done={i.status === "accepted"} />,
    },
  ],
  details: {
    title: (i) => i.title,
    render: (i) => <PlanItemDetails item={i} />,
  },
  fields: [
    {
      name: "title",
      label: "Работа",
      required: true,
      placeholder: "Проложить кабель UTP на 2 этаже",
      wide: true,
    },
    {
      name: "project",
      label: "Объект",
      type: "lookup",
      useOptions: useProjectOptions,
      required: true,
    },
    {
      name: "target",
      label: "Цель (target)",
      placeholder: "t3",
      hint: "Обязательна при создании. В ответе сервер её не возвращает — при изменении оставьте пустой, если не меняете.",
    },
    { name: "stage", label: "Этап", placeholder: "Монтаж" },
    { name: "position", label: "Порядковый номер", type: "int" },
    { name: "unit", label: "Единица", placeholder: "м" },
    {
      name: "volume",
      label: "Объём",
      type: "decimal",
      placeholder: "480",
      hint: "Нужен, если указаны единица или расценка.",
    },
    {
      name: "rate",
      label: "Расценка за единицу",
      type: "money",
      perm: "finance.view",
      placeholder: "35.00",
    },
    { name: "customer_qty", label: "Объём заказчика", type: "decimal" },
    { name: "crew", label: "Команда", type: "lookup", useOptions: useCrewOptions },
    { name: "assignee", label: "Исполнитель", type: "user" },
    { name: "start_date", label: "Начало по плану", type: "date" },
    { name: "due_date", label: "Срок", type: "date" },
    {
      name: "depends_on",
      label: "Выполняется после работы",
      type: "lookup",
      useOptions: usePlanItemOptions,
    },
    { name: "fact_start", label: "Начало фактически", type: "date" },
    { name: "fact_end", label: "Окончание фактически", type: "date" },
    { name: "fact_source", label: "Источник фактических дат" },
    { name: "deviation", label: "Причина отклонения" },
    { name: "details", label: "Что сделать", type: "textarea" },
  ],
};

export const checkConfig: DictionaryConfig<TrialCheck> = {
  noun: { one: "проверка", acc: "проверку" },
  // Проверки создаются только из карточки работы (принять / вернуть).
  fields: [],
  searchPlaceholder: "Кто проверял",
  defaultOrdering: "-checked_at",
  filters: [
    { name: "result", all: "Все результаты", options: trialResults },
    { name: "item", all: "Все работы", useOptions: usePlanItemOptions },
  ],
  emptyTitle: "Проверок пока не было",
  columns: [
    {
      key: "checked_at",
      header: "Когда",
      sort: "checked_at",
      cell: (c) => <DateText value={c.checked_at} time />,
    },
    { key: "item", header: "Работа", sort: "item", cell: (c) => <PlanItemName id={c.item} /> },
    {
      key: "result",
      header: "Результат",
      sort: "result",
      cell: (c) => <StatusBadge options={trialResults} tones={trialTone} code={c.result} />,
    },
    {
      key: "checked_by",
      header: "Проверил",
      cell: (c) => c.checked_by_name || <UserName id={c.checked_by} />,
    },
    { key: "comment", header: "Комментарий", cell: (c) => c.comment || "—" },
  ],
};

export const eventConfig: DictionaryConfig<PlanEvent> = {
  noun: { one: "отметка", acc: "отметку" },
  fields: [],
  searchPlaceholder: "Исполнитель",
  defaultOrdering: "-created_at",
  filters: [
    { name: "kind", all: "Все отметки", options: planEventKinds },
    { name: "item", all: "Все работы", useOptions: usePlanItemOptions },
  ],
  emptyTitle: "Отметок пока нет",
  columns: [
    {
      key: "created_at",
      header: "Когда",
      sort: "created_at",
      cell: (e) => <DateText value={e.created_at} time />,
    },
    { key: "item", header: "Работа", sort: "item", cell: (e) => <PlanItemName id={e.item} /> },
    {
      key: "kind",
      header: "Отметка",
      sort: "kind",
      cell: (e) => <Badge tone="info">{labelOf(planEventKinds, e.kind)}</Badge>,
    },
    { key: "actor", header: "Исполнитель", cell: (e) => e.actor_name || <UserName id={e.actor} /> },
    { key: "comment", header: "Комментарий", cell: (e) => e.comment || "—" },
  ],
};
