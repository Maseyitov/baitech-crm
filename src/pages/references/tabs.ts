/** Вкладки «Справочников» и права на чтение каждой. */
export const referenceTabs = [
  { to: "/references/rates", label: "Расценки работ", perm: "fin.rates" },
  { to: "/references/system-types", label: "Каталог систем", perm: "projects.view" },
  { to: "/references/employee-types", label: "Типы сотрудников", perm: "employees.view" },
];
