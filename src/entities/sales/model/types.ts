import type { Decimal } from "@/shared/api";

export interface Client {
  id: number;
  name: string;
  kind: string;
  contact_name: string;
  phone: string;
  email: string;
  address: string;
  requisites: string;
  contacts: string;
  note: string;
  created_at: string;
  created_by: number | null;
}

export interface Lead {
  id: number;
  lead_date: string;
  title: string;
  source: string;
  status: string;
  lost_reason: string;
  comment: string;
  created_at: string;
  client: number | null;
  manager: number | null;
}

/** КП. Номер, версия и статус задаёт сервер; статус меняется только действиями. */
export interface Offer {
  id: number;
  number: string;
  version: number;
  title: string;
  currency: string;
  status: string;
  valid_until: string | null;
  in_plan: boolean;
  note: string;
  terms_delivery: string;
  terms_pay: string;
  sent_on: string | null;
  sent_method: string;
  received_on: string | null;
  sent_file: string;
  created_at: string;
  root: number | null;
  client: number | null;
  lead: number | null;
  project: number | null;
  responsible: number | null;
  approved_by: number | null;
  created_by: number | null;
}

/** Строка КП. cost приходит только с правом fin.prices. */
export interface OfferLine {
  id: number;
  position: number;
  name: string;
  model_name: string;
  kind: string;
  unit: string;
  qty: Decimal;
  price: Decimal;
  discount: Decimal;
  cost?: Decimal;
  offer: number;
}

/** Договор. amount и retention_pct приходят только с правом fin.budget. */
export interface Contract {
  id: number;
  number: string;
  signed_on: string | null;
  amount?: Decimal;
  obligations: string;
  stages: string;
  pay_terms: string;
  appendices: string;
  extra_works: string;
  extra_basis: string;
  sign_source: string;
  retention_pct?: Decimal;
  status: string;
  created_at: string;
  project: number | null;
  client: number | null;
  offer: number | null;
}

/** Строка сметы объекта. sale и cost — только с правом fin.budget. */
export interface EstimateLine {
  id: number;
  position: number;
  category: string;
  system: string;
  area: string;
  model_name: string;
  source: string;
  name: string;
  unit: string;
  qty: Decimal;
  sale?: Decimal;
  cost?: Decimal;
  is_extra: boolean;
  created_at: string;
  project: number;
}
