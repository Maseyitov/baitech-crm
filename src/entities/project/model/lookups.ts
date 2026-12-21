import { usePermission } from "@/entities/session";
import { LOOKUP_PAGE, type LookupOption } from "@/shared/lib/lookup";
import { locationQueries, objectSystemQueries, projectQueries } from "./api";

/** Подпись объекта: «DEMO-5 — СКС офиса…». */
export const projectLabel = (p: { code: string; name: string }) =>
  p.code ? `${p.code} — ${p.name}` : p.name;

/** Доступные пользователю объекты (сервер отдаёт только те, где он участник). */
export function useProjectOptions(): LookupOption[] | undefined {
  const can = usePermission("projects.view");
  const { data } = projectQueries.useList(
    { ...LOOKUP_PAGE, ordering: "-created_at" },
    { enabled: can },
  );
  return can
    ? (data?.results.map((p) => ({ code: String(p.id), label: projectLabel(p) })) ?? [])
    : undefined;
}

/** Инженерные системы объекта (раздел «Паспорт»); без объекта — все доступные. */
export function useObjectSystemOptions(project?: number): LookupOption[] | undefined {
  const can = usePermission("projects.view");
  const { data, isError } = objectSystemQueries.useList(
    { ...LOOKUP_PAGE, ordering: "name", ...(project && { project }) },
    { enabled: can },
  );
  if (!can || isError) return undefined;
  return data?.results.map((s) => ({ code: String(s.id), label: s.name })) ?? [];
}

/** Помещения объекта для выбора родителя. */
export function useLocationOptions(project: number): LookupOption[] | undefined {
  const { data, isError } = locationQueries.useList({ ...LOOKUP_PAGE, project, ordering: "name" });
  if (isError) return undefined;
  return data?.results.map((l) => ({ code: String(l.id), label: l.name })) ?? [];
}
