import { usePermission } from "@/entities/session";
import { LOOKUP_PAGE, type LookupOption } from "@/shared/lib/lookup";
import { crewCompanyQueries, crewQueries } from "./api";

export function useCrewOptions(): LookupOption[] | undefined {
  const can = usePermission("projects.view");
  const { data } = crewQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }, { enabled: can });
  return can
    ? (data?.results.map((c) => ({ code: String(c.id), label: c.name })) ?? [])
    : undefined;
}

/** Компании одной команды — для выбора компании участника. */
export function useCrewCompanyOptions(group: number): LookupOption[] | undefined {
  const can = usePermission("projects.view");
  const { data } = crewCompanyQueries.useList(
    { ...LOOKUP_PAGE, group, ordering: "name" },
    { enabled: can },
  );
  return can
    ? (data?.results.map((c) => ({ code: String(c.id), label: c.name })) ?? [])
    : undefined;
}
