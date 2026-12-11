import type { DictionaryField } from "./types";

/** Деньги отправляем строкой с точкой, как требует API. */
export const normalize = (fields: DictionaryField[], values: Record<string, string>) =>
  Object.fromEntries(
    fields.map((f) => [
      f.name,
      f.type === "money"
        ? (values[f.name] ?? "").replace(/\s/g, "").replace(",", ".")
        : values[f.name],
    ]),
  );
