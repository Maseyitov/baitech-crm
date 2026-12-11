import { productQueries } from "@/entities/product";
import { usePermission } from "@/entities/session";
import { Card, Empty } from "@/shared/ui";
import { DictionaryTab } from "@/widgets/dictionary";
import { productConfig } from "./configs";

export { ProductPage } from "./ProductPage";

export function CatalogPage() {
  const can = usePermission("products.view");
  if (!can)
    return (
      <Card>
        <Empty title="Нет доступа к каталогу">Попросите руководителя выдать нужные права.</Empty>
      </Card>
    );
  return <DictionaryTab config={productConfig} queries={productQueries} />;
}
