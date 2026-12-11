import type { Decimal } from "@/shared/api";

/**
 * Работа плана. Жизненный цикл: todo → submit → review → check → accepted или rework.
 * rate — только с правом finance.view. can_submit — может ли текущий пользователь сдать работу.
 */
export interface PlanItem {
  id: number;
  executor: string;
  can_submit: boolean;
  title: string;
  details: string;
  status: string;
  unit: string;
  volume: Decimal | null;
  rate?: Decimal | null;
  claimed: Decimal;
  checked: Decimal;
  closed: Decimal;
  customer_qty: Decimal | null;
  status_changed_at: string | null;
  start_date: string | null;
  due_date: string | null;
  stage: string;
  fact_start: string | null;
  fact_end: string | null;
  fact_source: string;
  deviation: string;
  position: number | null;
  created_at: string;
  updated_at: string;
  project: number;
  crew: number | null;
  assignee: number | null;
  depends_on: number | null;
  created_by: number | null;
}

export interface PlanEvent {
  id: number;
  kind: string;
  comment: string;
  actor_name: string;
  created_at: string;
  item: number;
  actor: number | null;
}

export interface TrialCheck {
  id: number;
  result: string;
  comment: string;
  checked_by_name: string;
  checked_at: string;
  item: number;
  checked_by: number | null;
}

export interface TrialPhoto {
  id: number;
  image: string;
  trial: number;
}

export interface SubmitInput {
  qty?: Decimal;
  comment?: string;
}

export interface CheckInput {
  result: "passed" | "failed";
  qty?: Decimal;
  comment?: string;
  photos?: File[];
}
