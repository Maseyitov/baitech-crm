import { usePermission } from "@/entities/session";
import { LOOKUP_PAGE, type LookupOption } from "@/shared/lib/lookup";
import { planItemQueries } from "./api";

export function usePlanItemOptions(): LookupOption[] | undefined {
  const can = usePermission("projects.view");
  const { data } = planItemQueries.useList(
    { ...LOOKUP_PAGE, ordering: "position" },
    { enabled: can },
  );
  return can
    ? (data?.results.map((i) => ({ code: String(i.id), label: `№${i.id} — ${i.title}` })) ?? [])
    : undefined;
}
