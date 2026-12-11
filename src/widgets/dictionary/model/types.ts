import type { Column } from "@/shared/ui";

export interface DictionaryField {
  name: string;
  label: string;
  type?: "text" | "textarea" | "money";
  required?: boolean;
  placeholder?: string;
  hint?: string;
}

export interface DictionaryConfig<T extends { id: number }> {
  /** «расценку», «тип системы» — для кнопок и сообщений. */
  noun: { one: string; acc: string };
  columns: Column<T>[];
  fields: DictionaryField[];
  toValues: (item: T) => Record<string, string>;
  /** Право на создание, изменение и удаление. */
  editPerm: string;
  searchPlaceholder: string;
  defaultOrdering?: string;
}
