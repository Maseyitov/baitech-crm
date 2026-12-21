import { Link } from "react-router";
import { useClientOptions } from "../model/lookups";

/** Имя клиента ссылкой на его карточку. */
export function ClientLink({ id }: { id: number | null | undefined }) {
  const options = useClientOptions();
  if (!id) return <span className="text-muted">—</span>;
  const name = options?.find((o) => o.code === String(id))?.label ?? `Клиент №${id}`;
  return (
    <Link
      to={`/sales/clients/${id}`}
      onClick={(e) => e.stopPropagation()}
      className="text-navy hover:text-green"
    >
      {name}
    </Link>
  );
}
