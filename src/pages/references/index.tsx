import { employeeTypeQueries, rateQueries, systemTypeQueries } from "@/entities/reference";
import { DictionaryTab } from "@/widgets/dictionary";
import { employeeTypeConfig, rateConfig, systemTypeConfig } from "./configs";

export { ReferencesPage } from "./ReferencesPage";
export { AuditTab } from "./AuditTab";

export const RatesTab = () => <DictionaryTab config={rateConfig} queries={rateQueries} />;
export const SystemTypesTab = () => (
  <DictionaryTab config={systemTypeConfig} queries={systemTypeQueries} />
);
export const EmployeeTypesTab = () => (
  <DictionaryTab config={employeeTypeConfig} queries={employeeTypeQueries} />
);
