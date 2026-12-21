import type { Decimal } from "@/shared/api";

export interface ProjectSummary {
  trials: {
    accepted: number;
    review: number;
    rework: number;
    todo: number;
    total: number;
    percent: number;
    passed: number;
    failed: number;
    pending: number;
  };
  /** v — готовность в процентах; why — почему не посчитана (если пусто, всё в порядке). */
  readiness: { v: number | null; why: string };
}

/**
 * Объект (проект) монтажа. estimated_price / actual_price — только с правом finance.view;
 * kp_file / contract_file — только с открытым разделом kp / contract.
 */
export interface Project {
  id: number;
  name: string;
  kp_file?: string | null;
  contract_file?: string | null;
  code: string;
  currency: string;
  estimated_price?: Decimal | null;
  actual_price?: Decimal | null;
  customer: string;
  address: string;
  site_contact: string;
  status: string;
  status_reason: string;
  plan_start: string | null;
  plan_end: string | null;
  fact_start: string | null;
  fact_end: string | null;
  base_locked: boolean;
  created_at: string;
  updated_at: string;
  client: number | null;
  pm: number | null;
  created_by: number | null;
}

/** Файл сметы (раздел estimates). */
export interface ProjectEstimate {
  id: number;
  name: string;
  file: string | null;
  uploaded_at: string;
  project: number;
  uploaded_by: number | null;
}

export interface ProjectMember {
  id: number;
  added_at: string;
  project: number;
  user: number;
  added_by: number | null;
}

/** Открытый сотруднику раздел объекта (kp, contract, estimates, passport). */
export interface ProjectAccess {
  id: number;
  section: string;
  granted_at: string;
  project: number;
  user: number;
  granted_by: number | null;
}

/** PDF и DWG чертежей по стадии проектирования. */
export interface DesignStageFiles {
  id: number;
  stage: string;
  pdf_file: string | null;
  dwg_file: string | null;
  updated_at: string;
  project: number;
  updated_by: number | null;
}

export interface ObjectPassport {
  id: number;
  customer: string;
  address: string;
  program: string;
  general_contractor: string;
  design_org: string;
  ppr_contractor: string;
  fire_class: string;
  composition: string;
  floors: string;
  room_heights: string;
  lowcurrent_rooms: string;
  climate: string;
  planned_start: string | null;
  planned_end: string | null;
  actual_start: string | null;
  actual_end: string | null;
  status: string;
  status_source: string;
  status_date: string | null;
  updated_at: string;
  project: number;
  manager: number | null;
  updated_by: number | null;
}

export interface ObjectContact {
  id: number;
  name: string;
  position: string;
  phone: string;
  email: string;
  note: string;
  project: number;
}

export interface ObjectSystem {
  id: number;
  name: string;
  name_key: string;
  note: string;
  project: number;
}

/** Дерево помещений: здание → этаж → участок / зона. */
export interface ObjectLocation {
  id: number;
  kind: string;
  name: string;
  project: number;
  parent: number | null;
}

/** Препятствие; закрыто, когда проставлен resolved_at. */
export interface ObjectObstacle {
  id: number;
  description: string;
  cause: string;
  needed_solution: string;
  due_date: string | null;
  created_at: string;
  resolved_at: string | null;
  project: number;
  responsible: number | null;
  created_by: number | null;
  resolved_by: number | null;
}

/** Документ паспорта; приложения к договору (appendix) — только с finance.view. */
export interface ObjectDocument {
  id: number;
  kind: string;
  name: string;
  file: string | null;
  uploaded_at: string;
  project: number;
  uploaded_by: number | null;
}
