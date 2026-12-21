import type { ListQuery } from "@/shared/api";

/** Вариант выпадающего списка (совпадает с Option из /meta/). */
export interface LookupOption {
  code: string;
  label: string;
}

/** Большая страница для выпадающих списков. */
export const LOOKUP_PAGE: ListQuery = { page_size: 500 };

/** Подпись записи по номеру; не найдена — «№id». */
export const lookupLabel = (options: LookupOption[] | undefined, id: number | null | undefined) =>
  id == null ? "" : (options?.find((o) => o.code === String(id))?.label ?? `№${id}`);
