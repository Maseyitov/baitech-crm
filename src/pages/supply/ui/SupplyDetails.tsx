import { UserName } from "@/entities/employee";
import { ProjectLink } from "@/entities/project";
import { supplyItemQueries, type Supply } from "@/entities/supply";
import { DateText } from "@/shared/ui";
import { DictionaryTab } from "@/widgets/dictionary";
import { supplyItemConfig } from "../nested";

export function SupplyDetails({ supply: s }: { supply: Supply }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
        <ProjectLink id={s.project} />
        <span>
          создал <UserName id={s.created_by} />, <DateText value={s.created_at} />
        </span>
        <span>
          изменён <DateText value={s.updated_at} time />
        </span>
      </div>
      {s.comment && <p className="text-sm whitespace-pre-line">{s.comment}</p>}
      <DictionaryTab
        config={supplyItemConfig}
        queries={supplyItemQueries}
        fixed={{ supply: s.id }}
      />
    </div>
  );
}
