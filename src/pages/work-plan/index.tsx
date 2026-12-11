import { planEventQueries, planItemQueries, trialCheckQueries } from "@/entities/plan";
import { DictionaryTab } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { checkConfig, eventConfig, planItemConfig } from "@/widgets/work-plan";
import { workPlanTabs } from "./tabs";

export const WorkPlanPage = () => (
  <SectionTabs base="/work-plan" tabs={workPlanTabs} noAccess="Нет доступа к плану работ" />
);

export const PlanItemsTab = () => (
  <DictionaryTab config={planItemConfig} queries={planItemQueries} />
);
export const ChecksTab = () => <DictionaryTab config={checkConfig} queries={trialCheckQueries} />;
export const PlanEventsTab = () => (
  <DictionaryTab config={eventConfig} queries={planEventQueries} />
);
