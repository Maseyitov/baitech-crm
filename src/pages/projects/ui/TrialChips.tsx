import { planItemQueries } from "@/entities/plan";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Badge, Card } from "@/shared/ui";
import { useProject } from "../model/context";

/** Шапка «Испытаний»: полоса принятого и счётчики работ по статусам. */
export function TrialChips() {
  const p = useProject();
  const { data } = planItemQueries.useList({ ...LOOKUP_PAGE, project: p.id, ordering: "position" });
  const items = data?.results ?? [];
  const count = (s: string) => items.filter((i) => i.status === s).length;
  const accepted = count("accepted");
  const share = items.length ? (accepted / items.length) * 100 : 0;
  return (
    <Card>
      <div className="h-2 overflow-hidden rounded-full bg-track">
        <i className="block h-full bg-green transition-[width]" style={{ width: `${share}%` }} />
      </div>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <Badge tone="ok">Принято: {accepted}</Badge>
        <Badge tone="info">На проверке: {count("review")}</Badge>
        <Badge tone="bad">На исправлении: {count("rework")}</Badge>
        <Badge>В работе: {count("todo")}</Badge>
      </div>
    </Card>
  );
}
