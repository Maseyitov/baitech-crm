import { employeeTypeQueries, rateQueries, systemTypeQueries } from "@/entities/reference";
import { DictPage, type DictQueries } from "./DictPage";

export { AuditTab } from "./AuditTab";

const q = (x: unknown) => x as DictQueries;

/** Справочники — отдельные страницы как ops/dict.html у бэкенда. */
export const RatesPage = () => (
  <DictPage
    title="Расценки работ"
    queries={q(rateQueries)}
    editPerm="fin.rates"
    fields={[
      { name: "name", label: "Работа", required: true },
      { name: "unit", label: "Единица", required: true, initial: "шт" },
      { name: "price", label: "Расценка", type: "money", required: true },
    ]}
  />
);
export const SystemTypesPage = () => (
  <DictPage
    title="Каталог систем"
    queries={q(systemTypeQueries)}
    editPerm="passport.edit"
    fields={[
      { name: "name", label: "Название", required: true },
      { name: "description", label: "Описание", type: "textarea" },
    ]}
  />
);
export const EmployeeTypesPage = () => (
  <DictPage
    title="Типы сотрудников"
    queries={q(employeeTypeQueries)}
    editPerm="employee_types.manage"
    fields={[{ name: "name", label: "Название", required: true }]}
  />
);
