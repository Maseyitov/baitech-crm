import { crudApi, type Decimal } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";

/** Расценка работ. Права: fin.rates на всё. */
export interface Rate {
  id: number;
  name: string;
  unit: string;
  price: Decimal;
}

export const rateApi = crudApi<Rate, Omit<Rate, "id">>("/rates/");
export const rateQueries = crudQueries("rates", rateApi);
