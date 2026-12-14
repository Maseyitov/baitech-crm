import { crewQueries, projectTeamQueries, teamPaymentQueries } from "@/entities/crew";
import { DictionaryTab, type Scope } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { crewConfig, projectTeamConfig, teamPaymentConfig } from "./configs";
import { teamsTabs } from "./tabs";

export { CrewPage } from "./CrewPage";

export const TeamsPage = () => (
  <SectionTabs base="/teams" tabs={teamsTabs} noAccess="Нет доступа к бригадам" />
);

export const CrewsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={crewConfig} queries={crewQueries} fixed={fixed} />
);
export const DeploymentsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={projectTeamConfig} queries={projectTeamQueries} fixed={fixed} />
);
export const TeamPaymentsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={teamPaymentConfig} queries={teamPaymentQueries} fixed={fixed} />
);
