/** Вкладки «Снабжения»: всё читается с правом supply.view. */
export const supplyTabs = [
  { to: "/supply/requests", label: "Заявки", perm: "supply.view" },
  { to: "/supply/purchases", label: "Закупки", perm: "supply.view" },
  { to: "/supply/deliveries", label: "Поставки", perm: "supply.view" },
  { to: "/supply/lists", label: "Списки материалов", perm: "supply.view" },
];
