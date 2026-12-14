import { assetQueries, stockMoveQueries, tripQueries, warehouseQueries } from "@/entities/stock";
import { DictionaryTab, type Scope } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { assetConfig, moveConfig, tripConfig, warehouseConfig } from "./configs";
import { warehouseTabs } from "./tabs";

export { StockBalanceTab } from "./ui/StockBalance";

export const WarehousePage = () => (
  <SectionTabs base="/warehouse" tabs={warehouseTabs} noAccess="Нет доступа к складу" />
);

export const MovesTab = ({ fixed }: Scope) => (
  <DictionaryTab config={moveConfig} queries={stockMoveQueries} fixed={fixed} />
);
export const WarehousesTab = ({ fixed }: Scope) => (
  <DictionaryTab config={warehouseConfig} queries={warehouseQueries} fixed={fixed} />
);
export const AssetsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={assetConfig} queries={assetQueries} fixed={fixed} />
);
export const TripsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={tripConfig} queries={tripQueries} fixed={fixed} />
);
