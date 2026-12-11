import { cn } from "@/shared/lib/cn";
import { clientStatusLabels } from "../model/status";
import type { ClientStatus } from "../model/types";

const styles: Record<ClientStatus, string> = {
  lead: "bg-amber-100 text-amber-800",
  active: "bg-emerald-100 text-emerald-800",
  inactive: "bg-slate-100 text-slate-600",
};

export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", styles[status])}>
      {clientStatusLabels[status]}
    </span>
  );
}
