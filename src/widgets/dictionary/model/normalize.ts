import dayjs from "dayjs";
import type { DictionaryField, FormValues } from "./types";

const toDecimal = (v: string) => v.replace(/\s/g, "").replace(",", ".");

/**
 * Значения формы → тело запроса. Деньги и количества — строкой с точкой (не float),
 * номера связей — числом, пустые необязательные поля — null.
 * Невыбранный необязательный select не отправляется: сервер подставит значение по умолчанию.
 */
export const normalize = (fields: DictionaryField[], values: FormValues) =>
  Object.fromEntries(
    fields
      .filter(
        (f) => f.type !== "select" || f.required || String(values[f.name] ?? "").trim() !== "",
      )
      .map((f) => {
        const raw = values[f.name];
        if (f.type === "checkbox") return [f.name, raw === true];
        const v = typeof raw === "string" ? raw.trim() : "";
        if (v === "") {
          const empty =
            f.nullable ||
            ["ref", "user", "lookup", "date", "datetime", "int", "money", "decimal"].includes(
              f.type ?? "",
            );
          return [f.name, empty ? null : ""];
        }
        if (f.type === "money" || f.type === "decimal") return [f.name, toDecimal(v)];
        if (["ref", "user", "lookup", "int"].includes(f.type ?? "")) return [f.name, Number(v)];
        // datetime-local без пояса → ISO с поясом браузера, как отдаёт сервер.
        if (f.type === "datetime") return [f.name, dayjs(v).format()];
        return [f.name, v];
      }),
  );

/** Запись → значения формы (null → "", числа → строки). */
export const toFormValues = (fields: DictionaryField[], item: Record<string, unknown>) =>
  Object.fromEntries(
    fields.map((f) => {
      const v = item[f.name];
      if (f.type === "checkbox") return [f.name, v === true];
      if (f.type === "datetime" && typeof v === "string" && v)
        return [f.name, dayjs(v).format("YYYY-MM-DDTHH:mm")];
      return [f.name, v == null ? "" : String(v)];
    }),
  ) as FormValues;

export const emptyValues = (fields: DictionaryField[]) =>
  Object.fromEntries(fields.map((f) => [f.name, f.type === "checkbox" ? false : ""])) as FormValues;

/** Для PATCH: только поля, которые отличаются от исходных значений. */
export const changedFields = (
  fields: DictionaryField[],
  values: FormValues,
  initial: FormValues,
) => {
  const after = normalize(fields, values);
  const before = normalize(fields, initial);
  return Object.fromEntries(Object.entries(after).filter(([k, v]) => v !== before[k]));
};
