import { Link } from "react-router";
import { Plus } from "lucide-react";
import { rewardKinds, rewardQueries, rewardStatuses, type Reward } from "@/entities/finance";
import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { ProjectLink } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { pickHref } from "@/shared/config/pick";
import { formatMoney } from "@/shared/lib/money";
import { formatQty } from "@/shared/lib/qty";
import { Alert, BkTable, Card, Td } from "@/shared/ui";
import { Status } from "./cells";

const rule = (r: Reward) =>
  [
    labelOf(rewardKinds, r.kind),
    r.rate && `${formatQty(r.rate)} %`,
    r.fixed && formatMoney(r.fixed),
  ]
    .filter(Boolean)
    .join(" · ");

/** «Вознаграждения» — как у бэкенда: кнопка добавления и таблица правил по объектам. */
export function RewardsPage() {
  const canAdd = usePermission("fin.rewards");
  const { data, error, isPending } = rewardQueries.useList({ page_size: 500, ordering: "-id" });
  const rows = data?.results ?? [];

  return (
    <div className="space-y-3.5">
      {canAdd && (
        <div className="flex justify-end">
          <Link
            to={pickHref("reward")}
            className="inline-flex min-h-10 items-center gap-2 rounded-ctl border border-green bg-linear-to-b from-[#07a65a] to-green px-3.5 text-sm font-medium text-white shadow-pri hover:to-green-dark"
          >
            <Plus size={18} /> Добавить вознаграждение
          </Link>
        </div>
      )}
      {error && <Alert>{getErrorMessage(error)}</Alert>}
      <Card className="p-0">
        {isPending ? (
          <div className="m-4 h-24 animate-pulse rounded bg-surface2" />
        ) : (
          <BkTable
            head={["Объект", "Получатель", "Правило", "Статус"]}
            empty="Записей нет"
            hasRows={rows.length > 0}
          >
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                <Td>
                  <ProjectLink id={r.project} />
                </Td>
                <Td>
                  <UserName id={r.user} />
                </Td>
                <Td>{rule(r) || "—"}</Td>
                <Td>
                  <Status options={rewardStatuses} code={r.status} />
                </Td>
              </tr>
            ))}
          </BkTable>
        )}
      </Card>
    </div>
  );
}
