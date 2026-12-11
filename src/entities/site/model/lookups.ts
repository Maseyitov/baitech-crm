import { usePermission } from "@/entities/session";
import { LOOKUP_PAGE, type LookupOption } from "@/shared/lib/lookup";
import { taskQueries } from "./api";

export function useTaskOptions(): LookupOption[] | undefined {
  const can = usePermission("projects.view");
  const { data } = taskQueries.useList({ ...LOOKUP_PAGE, ordering: "due" }, { enabled: can });
  return can
    ? (data?.results.map((t) => ({ code: String(t.id), label: `№${t.id} — ${t.title}` })) ?? [])
    : undefined;
}
