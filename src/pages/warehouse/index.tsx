import { assetQueries, stockMoveQueries, tripQueries, warehouseQueries } from "@/entities/stock";
import { DictionaryTab } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import { assetConfig, moveConfig, tripConfig, warehouseConfig } from "./configs";
import { warehouseTabs } from "./tabs";

export { StockBalanceTab } from "./ui/StockBalance";

export const WarehousePage = () => (
  <SectionTabs base="/warehouse" tabs={warehouseTabs} noAccess="Нет доступа к складу" />
);

export const MovesTab = () => <DictionaryTab config={moveConfig} queries={stockMoveQueries} />;
export const WarehousesTab = () => (
  <DictionaryTab config={warehouseConfig} queries={warehouseQueries} />
);
export const AssetsTab = () => <DictionaryTab config={assetConfig} queries={assetQueries} />;
export const TripsTab = () => <DictionaryTab config={tripConfig} queries={tripQueries} />;
