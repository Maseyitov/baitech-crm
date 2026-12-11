/** Вкладки «Бригад»: команды видны с projects.view, выплаты — с fin.crewpay. */
export const teamsTabs = [
  { to: "/teams/crews", label: "Команды", perm: "projects.view" },
  { to: "/teams/deployments", label: "На объектах", perm: "projects.view" },
  { to: "/teams/payments", label: "Выплаты", perm: "fin.crewpay" },
];
