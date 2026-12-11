/** Вкладки «Продаж»: всё читается с правом sales.view. */
export const salesTabs = [
  { to: "/sales/funnel", label: "Воронка", perm: "sales.view" },
  { to: "/sales/leads", label: "Обращения", perm: "sales.view" },
  { to: "/sales/clients", label: "Клиенты", perm: "sales.view" },
  { to: "/sales/offers", label: "КП", perm: "sales.view" },
  { to: "/sales/contracts", label: "Договоры", perm: "sales.view" },
  { to: "/sales/estimate", label: "Сметы", perm: "sales.view" },
];
