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
