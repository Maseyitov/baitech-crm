/** Вкладки «Плана работ и испытаний»: всё читается с правом projects.view. */
export const workPlanTabs = [
  { to: "/work-plan/items", label: "План работ", perm: "projects.view" },
  { to: "/work-plan/checks", label: "Проверки", perm: "projects.view" },
  { to: "/work-plan/events", label: "Отметки исполнителей", perm: "projects.view" },
];
