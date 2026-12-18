import type { PickKind } from "@/shared/config/pick";
import type { ReactNode } from "react";
import type { Option } from "@/entities/meta";
import type { Column } from "@/shared/ui";

export type FieldValue = string | boolean;
export type FormValues = Record<string, FieldValue>;

export interface DictionaryField {
  name: string;
  label: string;
  /**
   * money — деньги (2 знака), decimal — количество или процент (3 знака),
   * ref — номер связанной записи (объект, договор, акт…), user — сотрудник,
   * datetime — дата и время (уходит с часовым поясом), int — целое число (пробег).
   */
  type?:
    | "text"
    | "textarea"
    | "money"
    | "decimal"
    | "select"
    | "date"
    | "checkbox"
    | "ref"
    | "user"
    | "lookup"
    | "datetime"
    | "int";
  required?: boolean;
  placeholder?: string;
  hint?: string;
  /** Варианты для select; строкой — список из /meta/ (roles, currencies). */
  options?: Option[] | "roles" | "currencies";
  /**
   * Для lookup: хук со списком вариантов (клиенты, КП…). undefined — списка нет
   * (нет доступа), тогда вводится номер.
   */
  useOptions?: () => Option[] | undefined;
  /** Поле видно и отправляется только с этим правом (деньги, скрытые без права). */
  perm?: string;
  /** Пустое значение отправлять как null, а не "". */
  nullable?: boolean;
  /** Поле на всю ширину формы. */
  wide?: boolean;
}

export interface ListFilter {
  name: string;
  /** Подпись пункта «все», например «Все статусы». */
  all: string;
  options?: Option[];
  /** Варианты с сервера (склады, автомобили); undefined — нет доступа, фильтр скрыт. */
  useOptions?: () => Option[] | undefined;
}

export interface DictionaryConfig<T extends { id: number }> {
  /** «расценку», «тип системы» — для кнопок и сообщений. */
  noun: { one: string; acc: string };
  /** perm — колонка видна только с этим правом. */
  columns: (Column<T> & { perm?: string })[];
  /** Нет полей — только просмотр. */
  fields: DictionaryField[];
  /** Значения формы из записи; по умолчанию берутся одноимённые поля. */
  toValues?: (item: T) => FormValues;
  /** Значения новой записи. */
  defaults?: () => FormValues;
  /** Право на создание, изменение и удаление. Без него — только просмотр. */
  editPerm?: string;
  /** Отдельное право на удаление (по умолчанию editPerm). */
  deletePerm?: string;
  /** Отдельная страница записи: клик по строке ведёт туда. */
  rowHref?: (item: T) => string;
  /** Право только на создание (комментарии нельзя менять и удалять). */
  createPerm?: string;
  searchPlaceholder?: string;
  defaultOrdering?: string;
  filters?: ListFilter[];
  /** Фильтр по периоду: поле даты и подпись. */
  period?: { field: string; label: string };
  /** Фильтр по номеру объекта. */
  projectFilter?: boolean;
  emptyTitle?: string;
  /** Карточка записи по клику на строку. */
  details?: { title: (item: T) => string; render: (item: T) => ReactNode };
  formSize?: "md" | "lg";
  /**
   * Запись живёт внутри объекта: на общих страницах «Добавить» ведёт на выбор объекта
   * (/new/<pick>), а форма открывается уже на странице объекта.
   */
  pick?: PickKind;
  /** Своя страница создания (например, /projects/new) вместо модального окна. */
  createHref?: string;
}

/** Список внутри карточки: поля с фиксированным значением (обычно project). */
export interface Scope {
  fixed?: Record<string, number>;
}
