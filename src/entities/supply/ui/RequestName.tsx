import { lookupLabel } from "@/shared/lib/lookup";
import { useRequestOptions } from "../model/lookups";

/** Заявка подписью «№31 — Кабель UTP cat.6». */
export function RequestName({ id }: { id: number | null | undefined }) {
  const options = useRequestOptions();
  if (!id) return <span className="text-muted">—</span>;
  return <>{options ? lookupLabel(options, id) : `Заявка №${id}`}</>;
}
