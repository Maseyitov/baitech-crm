import {
  clientQueries,
  contractQueries,
  estimateLineQueries,
  leadQueries,
  offerQueries,
} from "@/entities/sales";
import { DictionaryTab } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { clientConfig, contractConfig, estimateConfig, leadConfig, offerConfig } from "./configs";
import { salesTabs } from "./tabs";

export { ClientPage } from "./ClientPage";
export { Funnel as FunnelTab } from "./ui/Funnel";

export const SalesPage = () => (
  <SectionTabs base="/sales" tabs={salesTabs} noAccess="Нет доступа к продажам" />
);

export const LeadsTab = () => <DictionaryTab config={leadConfig} queries={leadQueries} />;
export const ClientsTab = () => <DictionaryTab config={clientConfig} queries={clientQueries} />;
export const OffersTab = () => <DictionaryTab config={offerConfig} queries={offerQueries} />;
export const ContractsTab = () => (
  <DictionaryTab config={contractConfig} queries={contractQueries} />
);
export const EstimateTab = () => (
  <DictionaryTab config={estimateConfig} queries={estimateLineQueries} />
);
