import { Link } from "react-router";
import { lookupLabel } from "@/shared/lib/lookup";
import { useProjectOptions } from "../model/lookups";

/** Объект ссылкой на его карточку: «DEMO-5 — СКС офиса…» (или номер, если списка нет). */
export function ProjectLink({ id }: { id: number | null | undefined }) {
  const options = useProjectOptions();
  if (!id) return <span className="text-muted">—</span>;
  const known = options?.some((o) => o.code === String(id));
  return (
    <Link
      to={`/projects/${id}`}
      onClick={(e) => e.stopPropagation()}
      className="inline-block min-w-[160px] text-navy hover:text-green max-sm:min-w-0"
    >
      {known ? lookupLabel(options, id) : `Объект №${id}`}
    </Link>
  );
}
