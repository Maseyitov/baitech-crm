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
   * ref — номер связанной записи (объект, договор, акт…), user — сотрудник.
   */
  type?:
    "text" | "textarea" | "money" | "decimal" | "select" | "date" | "checkbox" | "ref" | "user";
  required?: boolean;
  placeholder?: string;
  hint?: string;
  /** Варианты для select; строкой — список из /meta/ (roles, currencies). */
  options?: Option[] | "roles" | "currencies";
  /** Пустое значение отправлять как null, а не "". */
  nullable?: boolean;
  /** Поле на всю ширину формы. */
  wide?: boolean;
}

export interface ListFilter {
  name: string;
  /** Подпись пункта «все», например «Все статусы». */
  all: string;
  options: Option[];
}

export interface DictionaryConfig<T extends { id: number }> {
  /** «расценку», «тип системы» — для кнопок и сообщений. */
  noun: { one: string; acc: string };
  columns: Column<T>[];
  /** Нет полей — только просмотр. */
  fields: DictionaryField[];
  /** Значения формы из записи; по умолчанию берутся одноимённые поля. */
  toValues?: (item: T) => FormValues;
  /** Значения новой записи. */
  defaults?: () => FormValues;
  /** Право на создание, изменение и удаление. Без него — только просмотр. */
  editPerm?: string;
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
}
