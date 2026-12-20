import { useProjectSummary } from "@/entities/project";
import { Card } from "@/shared/ui";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-ctl border border-line bg-surface2/60 p-3">
      <div className="text-[12.5px] text-muted">{label}</div>
      <div className="mt-1 font-head text-xl font-bold text-navy tabular-nums">{value}</div>
      {sub && <div className="mt-0.5 text-[12.5px] text-muted">{sub}</div>}
    </div>
  );
}

/** Сводка объекта: готовность и работы плана по статусам. */
export function ProjectSummary({ id }: { id: number }) {
  const { data, isLoading, isError } = useProjectSummary(id);
  if (isLoading) return <Card className="h-24 animate-pulse" />;
  if (isError || !data?.readiness || !data.trials) return null;
  const t = data.trials;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat
        label="Готовность"
        value={data.readiness.v == null ? "—" : `${data.readiness.v}%`}
        sub={data.readiness.why || undefined}
      />
      <Stat
        label="Работ в плане"
        value={String(t.total)}
        sub={`принято ${t.accepted} · ${t.percent}%`}
      />
      <Stat label="На проверке" value={String(t.review)} sub={`на исправлении ${t.rework}`} />
      <Stat
        label="Проверки"
        value={`${t.passed} / ${t.failed}`}
        sub={`принято / не принято · ждут ${t.pending}`}
      />
    </div>
  );
}
