export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ListParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
}

/** Деньги и количества приходят строками ("1250000.00") — не переводить во float. */
export type Decimal = string;

export type ApiErrorBody = { detail?: string; code?: string; non_field_errors?: string[] } & Record<
  string,
  string[] | string | undefined
>;
