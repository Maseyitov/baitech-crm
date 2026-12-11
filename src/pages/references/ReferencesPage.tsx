import { SectionTabs } from "@/widgets/section-tabs";
import { referenceTabs } from "./tabs";

export const ReferencesPage = () => (
  <SectionTabs base="/references" tabs={referenceTabs} noAccess="Нет доступа к справочникам" />
);
