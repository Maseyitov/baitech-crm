import { useLocationOptions } from "@/entities/project";
import { lookupLabel } from "@/shared/lib/lookup";

/** Родитель помещения по названию. */
export function LocationParent({ project, id }: { project: number; id: number | null }) {
  const options = useLocationOptions(project);
  return id ? <>{lookupLabel(options, id)}</> : <span className="text-muted">—</span>;
}
