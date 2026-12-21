import type { LookupOption } from "@/shared/lib/lookup";

export interface FormSpec {
  name: string;
  label: string;
  type?: "text" | "number" | "money" | "date" | "datetime" | "select" | "textarea" | "checkbox";
  options?: LookupOption[];
  /** Пустой пункт списка; null — без пустого пункта. */
  empty?: string | null;
  required?: boolean;
  initial?: string | boolean;
  /** Выбор связи (id): в данные уходит число или null. */
  ref?: boolean;
  /** Половина ширины на широком экране (две колонки). */
  half?: boolean;
  /** Подзаголовок группы полей над этим полем. */
  section?: string;
  placeholder?: string;
  /** Пояснение под полем. */
  hint?: string;
}

export type FormValues = Record<string, string | boolean>;

export const formInitial = (fields: FormSpec[]): FormValues =>
  Object.fromEntries(
    fields.map((f) => [f.name, f.initial ?? (f.type === "checkbox" ? false : "")]),
  );

/** Значения формы → данные для API: пустые даты, числа и связи — null. */
export const formPayload = (fields: FormSpec[], values: FormValues) =>
  Object.fromEntries(
    fields.map((f) => {
      const v = values[f.name];
      if (f.type === "checkbox") return [f.name, !!v];
      const s = String(v ?? "").trim();
      if (f.ref) return [f.name, s ? Number(s) : null];
      if (["date", "datetime", "number", "money"].includes(f.type ?? ""))
        return [f.name, s || null];
      return [f.name, s];
    }),
  );
