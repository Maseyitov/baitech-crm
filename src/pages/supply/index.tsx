import {
  deliveryQueries,
  purchaseQueries,
  supplyQueries,
  supplyRequestQueries,
} from "@/entities/supply";
import { DictionaryTab, type Scope } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { requestConfig, supplyConfig } from "./configs";
import { deliveryConfig, purchaseConfig } from "./nested";
import { supplyTabs } from "./tabs";

export const SupplyPage = () => (
  <SectionTabs base="/supply" tabs={supplyTabs} noAccess="Нет доступа к снабжению" />
);

export const RequestsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={requestConfig} queries={supplyRequestQueries} fixed={fixed} />
);
export const PurchasesTab = ({ fixed }: Scope) => (
  <DictionaryTab config={purchaseConfig} queries={purchaseQueries} fixed={fixed} />
);
export const DeliveriesTab = ({ fixed }: Scope) => (
  <DictionaryTab config={deliveryConfig} queries={deliveryQueries} fixed={fixed} />
);
export const SupplyListsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={supplyConfig} queries={supplyQueries} fixed={fixed} />
);
