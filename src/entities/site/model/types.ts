import type { Decimal } from "@/shared/api";

export interface Task {
  id: number;
  title: string;
  due: string | null;
  status: string;
  created_at: string;
  system: string;
  area: string;
  description: string;
  participants: string;
  start: string | null;
  milestone: boolean;
  source: string;
  result_source: string;
  project: number | null;
  assignee: number | null;
  created_by: number | null;
  depends_on: number | null;
}

export interface ProjectStage {
  id: number;
  key: string;
  status: string;
  note: string;
  project: number;
}

export interface InputItem {
  id: number;
  title: string;
  received: boolean;
  received_on: string | null;
  note: string;
  system: string;
  provider: string;
  due: string | null;
  version: string;
  sufficient: boolean;
  missing: string;
  source: string;
  project: number;
  responsible: number | null;
}

export interface MobItem {
  id: number;
  title: string;
  done: boolean;
  done_at: string | null;
  excluded: boolean;
  exclude_basis: string;
  due: string | null;
  source: string;
  remark: string;
  project: number;
  done_by: number | null;
  resp: number | null;
}

export interface Blocker {
  id: number;
  title: string;
  need: string;
  system: string;
  area: string;
  closed_source: string;
  due: string | null;
  status: string;
  created_at: string;
  closed_at: string | null;
  project: number;
  resp: number | null;
}

/** Одна запись на объект: на чём остановились и что нужно для продолжения. */
export interface ProjectState {
  id: number;
  stage: string;
  area: string;
  last_done: string;
  stopped_at: string;
  next_step: string;
  due: string | null;
  reason: string;
  need: string;
  source: string;
  updated_at: string;
  project: number;
  resp: number | null;
  updated_by: number | null;
}

export interface DesignSection {
  id: number;
  name: string;
  status: string;
  due: string | null;
  note: string;
  code: string;
  composition: string;
  version: string;
  labor: Decimal | null;
  stage: string;
  review_result: string;
  handed_on: string | null;
  approval: string;
  changes: string;
  is_current: boolean;
  project: number;
  designer: number | null;
  reviewer: number | null;
}

export interface Remark {
  id: number;
  text: string;
  status: string;
  system: string;
  area: string;
  link: string;
  due: string | null;
  reply: string;
  fix_source: string;
  created_at: string;
  project: number;
  author: number | null;
  executor: number | null;
  checked_by: number | null;
}

export interface ProjectComment {
  id: number;
  text: string;
  created_at: string;
  project: number;
  author: number | null;
}

/** Событие ленты объекта; денежные видны с правом fin.budget. */
export interface ProjectEvent {
  id: number;
  text: string;
  money: boolean;
  at: string;
  project: number;
  user: number | null;
}

/** Документ объекта; is_fin — финансовый, виден с правом fin.docs. */
export interface ProjectDocument {
  id: number;
  title: string;
  kind: string;
  file: string | null;
  is_fin: boolean;
  status: string;
  system: string;
  direction: string;
  number: string;
  doc_date: string | null;
  recipient: string;
  method: string;
  receipt_source: string;
  reply_due: string | null;
  version: string;
  signers: string;
  sign_checked_by: string;
  sign_basis: string;
  uploaded_at: string;
  project: number;
  responsible: number | null;
  uploaded_by: number | null;
}

export interface SystemProgress {
  id: number;
  status: string;
  progress: number;
  weight: number;
  system: number;
}

export interface PtoItem {
  id: number;
  title: string;
  kind: string;
  status: string;
  file: string | null;
  note: string;
  system: string;
  ready_on: string | null;
  ready_source: string;
  handed_on: string | null;
  handed_source: string;
  accepted_on: string | null;
  accepted_source: string;
  remarks: string;
  project: number;
}

export interface MaterialUse {
  id: number;
  quantity: Decimal;
  used_on: string | null;
  note: string;
  request: number;
  created_by: number | null;
}
