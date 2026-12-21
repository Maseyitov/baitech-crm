import {
  clientQueries,
  contractQueries,
  estimateLineQueries,
  leadQueries,
  offerQueries,
} from "@/entities/sales";
import { DictionaryTab, type Scope } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { clientConfig, contractConfig, estimateConfig, leadConfig, offerConfig } from "./configs";
import { salesTabs } from "./tabs";

export { ClientPage } from "./ClientPage";
export { Funnel as FunnelTab } from "./ui/Funnel";

export const SalesPage = () => (
  <SectionTabs base="/sales" tabs={salesTabs} noAccess="Нет доступа к продажам" />
);

export const LeadsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={leadConfig} queries={leadQueries} fixed={fixed} />
);
export const ClientsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={clientConfig} queries={clientQueries} fixed={fixed} />
);
export const OffersTab = ({ fixed }: Scope) => (
  <DictionaryTab config={offerConfig} queries={offerQueries} fixed={fixed} />
);
export const ContractsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={contractConfig} queries={contractQueries} fixed={fixed} />
);
export const EstimateTab = ({ fixed }: Scope) => (
  <DictionaryTab config={estimateConfig} queries={estimateLineQueries} fixed={fixed} />
);
