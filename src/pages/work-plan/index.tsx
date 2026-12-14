import { planEventQueries, planItemQueries, trialCheckQueries } from "@/entities/plan";
import { DictionaryTab, type Scope } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { checkConfig, eventConfig, planItemConfig } from "@/widgets/work-plan";
import { workPlanTabs } from "./tabs";

export const WorkPlanPage = () => (
  <SectionTabs base="/work-plan" tabs={workPlanTabs} noAccess="Нет доступа к плану работ" />
);

export const PlanItemsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={planItemConfig} queries={planItemQueries} fixed={fixed} />
);
export const ChecksTab = ({ fixed }: Scope) => (
  <DictionaryTab config={checkConfig} queries={trialCheckQueries} fixed={fixed} />
);
export const PlanEventsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={eventConfig} queries={planEventQueries} fixed={fixed} />
);
