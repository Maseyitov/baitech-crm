import {
  deliveryQueries,
  purchaseQueries,
  supplyQueries,
  supplyRequestQueries,
} from "@/entities/supply";
import { DictionaryTab } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { requestConfig, supplyConfig } from "./configs";
import { deliveryConfig, purchaseConfig } from "./nested";
import { supplyTabs } from "./tabs";

export const SupplyPage = () => (
  <SectionTabs base="/supply" tabs={supplyTabs} noAccess="Нет доступа к снабжению" />
);

export const RequestsTab = () => (
  <DictionaryTab config={requestConfig} queries={supplyRequestQueries} />
);
export const PurchasesTab = () => (
  <DictionaryTab config={purchaseConfig} queries={purchaseQueries} />
);
export const DeliveriesTab = () => (
  <DictionaryTab config={deliveryConfig} queries={deliveryQueries} />
);
export const SupplyListsTab = () => <DictionaryTab config={supplyConfig} queries={supplyQueries} />;
