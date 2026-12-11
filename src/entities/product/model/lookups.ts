import { usePermission } from "@/entities/session";
import { LOOKUP_PAGE, type LookupOption } from "@/shared/lib/lookup";
import { productQueries } from "./api";

/** Товары для выпадающих списков. Без products.view — undefined (вводится номер). */
export function useProductOptions(): LookupOption[] | undefined {
  const can = usePermission("products.view");
  const { data } = productQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }, { enabled: can });
  return can
    ? (data?.results.map((p) => ({
        code: String(p.id),
        label: p.sku ? `${p.name} (${p.sku})` : p.name,
      })) ?? [])
    : undefined;
}
