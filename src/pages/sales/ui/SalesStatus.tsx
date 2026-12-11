import { labelOf, type Option } from "@/entities/meta";
import { salesTone } from "@/entities/sales";
import { Badge } from "@/shared/ui";

export function SalesStatus({ options, code }: { options: Option[]; code: string }) {
  return <Badge tone={salesTone[code] ?? "neutral"}>{labelOf(options, code)}</Badge>;
}
