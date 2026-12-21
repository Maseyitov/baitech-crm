import type { Decimal } from "@/shared/api";

export interface Warehouse {
  id: number;
  name: string;
  address: string;
  active: boolean;
  kind: string;
  project: number | null;
  responsible: number | null;
}

/** Строка GET /stock/balance/: остаток товара на складе. */
export interface StockBalance {
  product: { id: number; name: string; sku: string; unit: string };
  warehouse: { id: number; name: string };
  physical: Decimal;
  reserved: Decimal;
  available: Decimal;
}

export interface StockMove {
  id: number;
  type: string;
  qty: Decimal;
  receiver: string;
  crew: string;
  receipt_confirmed: boolean;
  serials: string;
  date: string;
  basis: string;
  created_at: string;
  product: number;
  wh: number | null;
  wh_to: number | null;
  project: number | null;
  created_by: number | null;
}

/** Инструмент, техника или автомобиль. */
export interface Asset {
  id: number;
  kind: string;
  name: string;
  code: string;
  status: string;
  holder: string;
  note: string;
  serial: string;
  issued_on: string | null;
  return_on: string | null;
  service_note: string;
  owner: string;
  specs: string;
  busy_from: string | null;
  busy_to: string | null;
  docs: string;
  project: number | null;
}

export interface Trip {
  id: number;
  date: string;
  driver: string;
  purpose: string;
  km_start: number | null;
  km_end: number | null;
  number: string;
  route: string;
  cargo: string;
  waybills: string;
  depart_plan: string | null;
  return_plan: string | null;
  depart_fact: string | null;
  return_fact: string | null;
  fuel: Decimal | null;
  vehicle: number | null;
  project: number | null;
  created_by: number | null;
}
