import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, crudApi, type Decimal } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";

/**
 * Товар каталога. price — только с правом finance.view,
 * buy_price и book_price — только с fin.prices (без права полей нет в ответе).
 */
export interface Product {
  id: number;
  name: string;
  sku: string;
  code: string;
  unit: string;
  currency: string;
  price?: Decimal;
  manufacturer: string;
  model_name: string;
  specs: string;
  pack_qty: Decimal | null;
  pack_unit: string;
  pack_basis: string;
  suppliers: string;
  buy_price?: Decimal;
  book_price?: Decimal;
  serial_tracking: boolean;
  photo: string | null;
  created_at: string;
  updated_at: string;
  created_by: number | null;
}

type ProductInput = Partial<
  Omit<Product, "id" | "photo" | "created_at" | "updated_at" | "created_by">
>;

export const productApi = crudApi<Product, ProductInput>("/products/");
export const productQueries = crudQueries("products", productApi);

/** Фото загружается multipart-запросом; null — удалить фото. */
export const useUploadProductPhoto = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: number; file: File | null }) => {
      if (!file) return api.patch<Product>(`/products/${id}/`, { photo: null }).then((r) => r.data);
      const form = new FormData();
      form.append("photo", file);
      return api.patch<Product>(`/products/${id}/`, form).then((r) => r.data);
    },
    onSuccess: (p) => {
      qc.setQueryData(productQueries.keys.item(p.id), p);
      return qc.invalidateQueries({ queryKey: productQueries.keys.all });
    },
  });
};
