import { Link } from "react-router";
import { lookupLabel } from "@/shared/lib/lookup";
import { useCrewCompanyOptions, useCrewOptions } from "../model/lookups";

/** Команда ссылкой на её карточку. */
export function CrewLink({ id }: { id: number | null | undefined }) {
  const options = useCrewOptions();
  if (!id) return <span className="text-muted">—</span>;
  return (
    <Link
      to={`/teams/crews/${id}`}
      onClick={(e) => e.stopPropagation()}
      className="text-navy hover:text-green"
    >
      {options ? lookupLabel(options, id) : `Команда №${id}`}
    </Link>
  );
}

export function CrewCompanyName({ group, id }: { group: number; id: number | null | undefined }) {
  const options = useCrewCompanyOptions(group);
  if (!id) return <span className="text-muted">—</span>;
  return <>{options ? lookupLabel(options, id) : `Компания №${id}`}</>;
}
