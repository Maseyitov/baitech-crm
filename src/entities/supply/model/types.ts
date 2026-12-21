import type { Decimal } from "@/shared/api";

/** Список материалов по объекту. */
export interface Supply {
  id: number;
  title: string;
  comment: string;
  created_at: string;
  updated_at: string;
  project: number;
  created_by: number | null;
}

/** Позиция списка. unit_price — только с правом finance.view. */
export interface SupplyItem {
  id: number;
  quantity: Decimal;
  unit_price?: Decimal | null;
  currency: string;
  comment: string;
  supply: number;
  product: number;
}

/** Заявка на закупку. price — только с правом finance.view. */
export interface SupplyRequest {
  id: number;
  title: string;
  unit: string;
  quantity: Decimal;
  planned_date: string | null;
  approved: boolean;
  comment: string;
  system: string;
  area: string;
  model_name: string;
  approved_qty: Decimal | null;
  supplier: string;
  price?: Decimal | null;
  currency: string;
  funding: string;
  replaced_model: string;
  replace_basis: string;
  cancelled: boolean;
  created_at: string;
  project: number;
  approved_by: number | null;
  product: number | null;
  responsible: number | null;
  created_by: number | null;
}

/** Закупка (заказ поставщику). price — только с правом finance.view. */
export interface Purchase {
  id: number;
  quantity: Decimal;
  supplier: string;
  price?: Decimal | null;
  currency: string;
  source: string;
  ordered_at: string | null;
  request: number;
  created_by: number | null;
}

/** Поставка: отгрузка по заявке и её приёмка. */
export interface Delivery {
  id: number;
  quantity: Decimal;
  shipped_at: string | null;
  carrier: string;
  trip: string;
  vehicle: string;
  waybill: string;
  from_addr: string;
  to_addr: string;
  receiver: string;
  defect: Decimal | null;
  accept_source: string;
  remarks: string;
  received: Decimal | null;
  accepted_at: string | null;
  request: number;
  accepted_by: number | null;
  created_by: number | null;
}

export interface AcceptInput {
  received?: Decimal;
  defect?: Decimal;
  accept_source?: string;
  remarks?: string;
}
