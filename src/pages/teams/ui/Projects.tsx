import { ProjectLink } from "@/entities/project";

/** Объекты команды: первые три ссылками. */
export function Projects({ ids }: { ids: number[] }) {
  if (ids.length === 0) return <span className="text-muted">—</span>;
  return (
    <span className="flex flex-wrap gap-x-2">
      {ids.slice(0, 3).map((id) => (
        <ProjectLink key={id} id={id} />
      ))}
      {ids.length > 3 && <span className="text-muted">ещё {ids.length - 3}</span>}
    </span>
  );
}
