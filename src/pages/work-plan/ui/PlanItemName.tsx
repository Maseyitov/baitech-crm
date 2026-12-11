import { usePlanItemOptions } from "@/entities/plan";
import { lookupLabel } from "@/shared/lib/lookup";

export function PlanItemName({ id }: { id: number }) {
  const options = usePlanItemOptions();
  return <>{options ? lookupLabel(options, id) : `Работа №${id}`}</>;
}
