import {
  actQueries,
  expenseQueries,
  finSnapshotQueries,
  payKitQueries,
  paymentQueries,
  rewardQueries,
} from "@/entities/finance";
import { DictionaryTab, type Scope } from "@/widgets/dictionary";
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

export { FinanceOverview } from "./ui/Overview";

export const FinancePage = () => (
  <SectionTabs base="/finance" tabs={financeTabs} noAccess="Нет доступа к финансам" />
);

export const ExpensesTab = ({ fixed }: Scope) => (
  <DictionaryTab config={expenseConfig} queries={expenseQueries} fixed={fixed} />
);
export const PaymentsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={paymentConfig} queries={paymentQueries} fixed={fixed} />
);
export const ActsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={actConfig} queries={actQueries} fixed={fixed} />
);
export const PayKitsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={payKitConfig} queries={payKitQueries} fixed={fixed} />
);
export const RewardsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={rewardConfig} queries={rewardQueries} fixed={fixed} />
);
export const SnapshotsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={snapshotConfig} queries={finSnapshotQueries} fixed={fixed} />
);
