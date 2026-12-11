import { crewQueries, projectTeamQueries, teamPaymentQueries } from "@/entities/crew";
import { DictionaryTab } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { crewConfig, projectTeamConfig, teamPaymentConfig } from "./configs";
import { teamsTabs } from "./tabs";

export { CrewPage } from "./CrewPage";

export const TeamsPage = () => (
  <SectionTabs base="/teams" tabs={teamsTabs} noAccess="Нет доступа к бригадам" />
);

export const CrewsTab = () => <DictionaryTab config={crewConfig} queries={crewQueries} />;
export const DeploymentsTab = () => (
  <DictionaryTab config={projectTeamConfig} queries={projectTeamQueries} />
);
export const TeamPaymentsTab = () => (
  <DictionaryTab config={teamPaymentConfig} queries={teamPaymentQueries} />
);
