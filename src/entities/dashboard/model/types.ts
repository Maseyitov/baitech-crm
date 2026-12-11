/** Поля без прав на просмотр не приходят, поэтому все необязательные. */
export interface DashboardCounters {
  my_open_tasks?: number;
  my_late_tasks?: number;
  projects?: number;
  projects_in_work?: number;
  open_blockers?: number;
  late_plan_items?: number;
  unread_chat?: number;
}
