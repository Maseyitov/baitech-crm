import dayjs from "dayjs";
import {
  CrewCompanyName,
  CrewLink,
  memberKinds,
  teamPaymentKinds,
  teamPaymentTone,
  useCrewCompanyOptions,
  useCrewOptions,
  type Crew,
  type CrewCompany,
  type CrewMember,
  type ProjectTeam,
  type TeamPayment,
} from "@/entities/crew";
import { UserName, useEmployeeOptions } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { ProjectLink } from "@/entities/project";
import { Badge, DateText, Flag, Money, Text } from "@/shared/ui";
import type { DictionaryConfig } from "@/widgets/dictionary";
import { Projects } from "./ui/Projects";

const EDIT = "crews.edit";

export const crewConfig: DictionaryConfig<Crew> = {
  noun: { one: "команда", acc: "команду" },
  editPerm: EDIT,
  searchPlaceholder: "Название или специализация",
  defaultOrdering: "name",
  rowHref: (c) => `/teams/crews/${c.id}`,
  filters: [{ name: "chief", all: "Все руководители", useOptions: useEmployeeOptions }],
  emptyTitle: "Команд пока нет",
  columns: [
    {
      key: "name",
      header: "Команда",
      sort: "name",
      cell: (c) => <Text value={c.name} sub={c.specialty} />,
    },
    { key: "chief", header: "Руководитель", sort: "chief", cell: (c) => <UserName id={c.chief} /> },
    { key: "projects", header: "Объекты", cell: (c) => <Projects ids={c.projects} /> },
    {
      key: "created_at",
      header: "Создана",
      sort: "created_at",
      cell: (c) => <DateText value={c.created_at} />,
    },
  ],
  fields: [
    { name: "name", label: "Название", required: true, placeholder: "Бригада Азамата" },
    { name: "specialty", label: "Специализация", placeholder: "СКС, видеонаблюдение" },
    { name: "chief", label: "Руководитель", type: "user" },
  ],
};

export const companyConfig: DictionaryConfig<CrewCompany> = {
  noun: { one: "компания", acc: "компанию" },
  editPerm: EDIT,
  searchPlaceholder: "Название, ответственный, телефон",
  defaultOrdering: "name",
  emptyTitle: "Сторонних компаний нет",
  columns: [
    {
      key: "name",
      header: "Компания",
      sort: "name",
      cell: (c) => <b className="font-medium">{c.name}</b>,
    },
    {
      key: "lead_name",
      header: "Ответственный",
      sort: "lead_name",
      cell: (c) => c.lead_name || "—",
    },
    {
      key: "lead_phone",
      header: "Телефон",
      cell: (c) =>
        c.lead_phone ? (
          <a
            href={`tel:${c.lead_phone.replace(/\s/g, "")}`}
            onClick={(e) => e.stopPropagation()}
            className="whitespace-nowrap text-navy hover:text-green"
          >
            {c.lead_phone}
          </a>
        ) : (
          "—"
        ),
    },
  ],
  fields: [
    { name: "name", label: "Название", required: true, placeholder: "ИП Сыдыков" },
    { name: "lead_name", label: "Ответственный за компанию" },
    { name: "lead_phone", label: "Телефон ответственного", placeholder: "+996 555 123 456" },
  ],
};

/** Состав команды: компании для выбора — только этой команды. */
export const memberConfig = (group: number): DictionaryConfig<CrewMember> => ({
  noun: { one: "участник", acc: "участника" },
  editPerm: EDIT,
  searchPlaceholder: "Имя, телефон, обязанности",
  defaultOrdering: "-is_lead",
  filters: [{ name: "kind", all: "Все участники", options: memberKinds }],
  emptyTitle: "В команде пока никого нет",
  columns: [
    {
      key: "name",
      header: "Участник",
      sort: "name",
      cell: (m) => (
        <div className="min-w-0">
          <span className="font-medium">{m.user ? <UserName id={m.user} /> : m.name || "—"}</span>
          {m.duty && <div className="text-[12.5px] text-muted">{m.duty}</div>}
        </div>
      ),
    },
    {
      key: "kind",
      header: "Откуда",
      sort: "kind",
      cell: (m) =>
        m.kind === "external" ? (
          <span>
            <CrewCompanyName group={m.group} id={m.company} />
          </span>
        ) : (
          labelOf(memberKinds, m.kind)
        ),
    },
    {
      key: "phone",
      header: "Телефон",
      cell: (m) =>
        m.phone ? (
          <a
            href={`tel:${m.phone.replace(/\s/g, "")}`}
            onClick={(e) => e.stopPropagation()}
            className="whitespace-nowrap text-navy hover:text-green"
          >
            {m.phone}
          </a>
        ) : (
          "—"
        ),
    },
    {
      key: "is_lead",
      header: "Роль",
      sort: "is_lead",
      cell: (m) => (m.is_lead ? <Flag on label="Старший" /> : null),
    },
  ],
  fields: [
    { name: "kind", label: "Кто", type: "select", required: true, options: memberKinds },
    { name: "user", label: "Сотрудник", type: "user", hint: "Для нашего сотрудника." },
    { name: "name", label: "Имя", hint: "Для человека из другой компании." },
    {
      name: "company",
      label: "Компания",
      type: "lookup",
      useOptions: () => useCrewCompanyOptions(group),
      hint: "Сначала добавьте её на вкладке «Компании».",
    },
    { name: "phone", label: "Телефон", placeholder: "+996 555 123 456" },
    { name: "duty", label: "Обязанности", placeholder: "Монтаж кабельных трасс" },
    { name: "is_lead", label: "Старший в команде", type: "checkbox" },
  ],
  defaults: () => ({ kind: "own" }),
});

export const projectTeamConfig: DictionaryConfig<ProjectTeam> = {
  noun: { one: "отправка на объект", acc: "команду на объект" },
  // Отправку можно только создать или отменить (удалить), изменения в API нет.
  createPerm: EDIT,
  deletePerm: EDIT,
  defaultOrdering: "-sent_at",
  projectFilter: true,
  filters: [{ name: "team", all: "Все команды", useOptions: useCrewOptions }],
  emptyTitle: "Команды на объекты не отправлялись",
  columns: [
    {
      key: "sent_at",
      header: "Отправлена",
      sort: "sent_at",
      cell: (p) => <DateText value={p.sent_at} time />,
    },
    { key: "team", header: "Команда", sort: "team", cell: (p) => <CrewLink id={p.team} /> },
    {
      key: "project",
      header: "Объект",
      sort: "project",
      cell: (p) => <ProjectLink id={p.project} />,
    },
    { key: "sent_by", header: "Отправил", cell: (p) => <UserName id={p.sent_by} /> },
  ],
  fields: [
    { name: "team", label: "Команда", type: "lookup", required: true, useOptions: useCrewOptions },
    {
      name: "project",
      label: "Объект №",
      type: "ref",
      required: true,
      placeholder: "5",
      hint: "Номер объекта. Выбор из списка появится с подключением раздела «Объекты».",
    },
  ],
};

export const teamPaymentConfig: DictionaryConfig<TeamPayment> = {
  noun: { one: "выплата команде", acc: "выплату" },
  editPerm: "fin.crewpay",
  searchPlaceholder: "Комментарий",
  defaultOrdering: "-paid_at",
  period: { field: "paid_at", label: "Дата" },
  filters: [
    { name: "team", all: "Все команды", useOptions: useCrewOptions },
    { name: "kind", all: "Все виды", options: teamPaymentKinds },
  ],
  emptyTitle: "Выплат пока нет",
  columns: [
    {
      key: "paid_at",
      header: "Дата",
      sort: "paid_at",
      cell: (p) => <DateText value={p.paid_at} />,
    },
    { key: "team", header: "Команда", sort: "team", cell: (p) => <CrewLink id={p.team} /> },
    {
      key: "kind",
      header: "Вид",
      sort: "kind",
      cell: (p) => (
        <Badge tone={teamPaymentTone[p.kind] ?? "neutral"}>
          {labelOf(teamPaymentKinds, p.kind)}
        </Badge>
      ),
    },
    {
      key: "amount",
      header: "Сумма",
      sort: "amount",
      className: "text-right",
      cell: (p) => (
        <span className={p.kind === "deduction" ? "text-bad" : undefined}>
          {p.kind === "deduction" && "− "}
          <Money value={p.amount} />
        </span>
      ),
    },
    { key: "comment", header: "Комментарий", cell: (p) => p.comment || "—" },
    { key: "created_by", header: "Внёс", cell: (p) => <UserName id={p.created_by} /> },
  ],
  fields: [
    { name: "team", label: "Команда", type: "lookup", required: true, useOptions: useCrewOptions },
    { name: "kind", label: "Вид", type: "select", required: true, options: teamPaymentKinds },
    { name: "amount", label: "Сумма", type: "money", required: true, placeholder: "250000.00" },
    { name: "paid_at", label: "Дата", type: "date", required: true },
    { name: "comment", label: "Комментарий", type: "textarea" },
  ],
  defaults: () => ({ kind: "payout", paid_at: dayjs().format("YYYY-MM-DD") }),
};
