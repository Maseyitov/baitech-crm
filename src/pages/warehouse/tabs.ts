/** Вкладки «Склада и техники»: всё читается с правом supply.view. */
export const warehouseTabs = [
  { to: "/warehouse/balance", label: "Остатки", perm: "supply.view" },
  { to: "/warehouse/moves", label: "Движение", perm: "supply.view" },
  { to: "/warehouse/warehouses", label: "Склады", perm: "supply.view" },
  { to: "/warehouse/assets", label: "Инструмент и техника", perm: "supply.view" },
  { to: "/warehouse/trips", label: "Рейсы", perm: "supply.view" },
];
