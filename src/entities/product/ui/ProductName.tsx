import { Link } from "react-router";
import { lookupLabel } from "@/shared/lib/lookup";
import { useProductOptions } from "../model/lookups";

/** Название товара ссылкой на карточку; без доступа к каталогу — «Товар №id». */
export function ProductName({ id }: { id: number | null | undefined }) {
  const options = useProductOptions();
  if (!id) return <span className="text-muted">—</span>;
  if (!options) return <>Товар №{id}</>;
  return (
    <Link
      to={`/catalog/${id}`}
      onClick={(e) => e.stopPropagation()}
      className="text-navy hover:text-green"
    >
      {lookupLabel(options, id)}
    </Link>
  );
}
