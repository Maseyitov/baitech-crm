import {
  actQueries,
  expenseQueries,
  finSnapshotQueries,
  payKitQueries,
  paymentQueries,
  rewardQueries,
} from "@/entities/finance";
import { DictionaryTab } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import {
  actConfig,
  expenseConfig,
  payKitConfig,
  paymentConfig,
  rewardConfig,
  snapshotConfig,
} from "./configs";
import { financeTabs } from "./tabs";

export const FinancePage = () => (
  <SectionTabs base="/finance" tabs={financeTabs} noAccess="Нет доступа к финансам" />
);

export const ExpensesTab = () => <DictionaryTab config={expenseConfig} queries={expenseQueries} />;
export const PaymentsTab = () => <DictionaryTab config={paymentConfig} queries={paymentQueries} />;
export const ActsTab = () => <DictionaryTab config={actConfig} queries={actQueries} />;
export const PayKitsTab = () => <DictionaryTab config={payKitConfig} queries={payKitQueries} />;
export const RewardsTab = () => <DictionaryTab config={rewardConfig} queries={rewardQueries} />;
export const SnapshotsTab = () => (
  <DictionaryTab config={snapshotConfig} queries={finSnapshotQueries} />
);
