/** Вкладки «Финансов» и права на чтение каждой. */
export const financeTabs = [
  { to: "/finance/overview", label: "По объектам", perm: "fin.budget" },
  { to: "/finance/expenses", label: "Расходы", perm: "fin.expenses" },
  { to: "/finance/payments", label: "Поступления", perm: "fin.payments" },
  { to: "/finance/acts", label: "Акты", perm: "fin.docs" },
  { to: "/finance/pay-kits", label: "Пакеты на оплату", perm: "fin.docs" },
  { to: "/finance/rewards", label: "Вознаграждения", perm: "fin.rewards" },
  { to: "/finance/snapshots", label: "Финансовые срезы", perm: "fin.profit" },
];

export const financePerms = [...new Set(financeTabs.map((t) => t.perm))];
