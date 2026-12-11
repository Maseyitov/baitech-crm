import { useState } from "react";
import {
  rewardBases,
  rewardKinds,
  rewardPayoutQueries,
  rewardStatuses,
  type Reward,
} from "@/entities/finance";
import { UserName } from "@/entities/employee";
import { labelOf, useMeta } from "@/entities/meta";
import { DictionaryTab } from "@/widgets/dictionary";
import { payoutConfig } from "../nested";
import { ProjectLink } from "@/entities/project";
import { InfoList, Money, Segments } from "@/shared/ui";
import { Status } from "./cells";

export function RewardDetails({ reward: r }: { reward: Reward }) {
  const [tab, setTab] = useState<"info" | "payouts">("info");
  const { data: meta } = useMeta();
  return (
    <div>
      <Segments
        items={[
          ["info", "Условия"],
          ["payouts", "Выплаты"],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "info" ? (
        <InfoList
          items={[
            ["Сотрудник", <UserName id={r.user} />],
            ["Объект", <ProjectLink id={r.project} />],
            ["Роль", labelOf(meta?.roles, r.role)],
            ["Статус", <Status options={rewardStatuses} code={r.status} />],
            ["Вид", labelOf(rewardKinds, r.kind)],
            ["База расчёта", labelOf(rewardBases, r.base)],
            ["Процент", r.rate && `${r.rate} %`],
            ["Фиксированная сумма", r.fixed && <Money value={r.fixed} />],
            ["Лимит", r.limit && <Money value={r.limit} />],
            ["Согласовал", r.approved_by && <UserName id={r.approved_by} />],
            ["Основание", r.basis_note],
            ["Условия начисления и выплаты", r.cond],
          ]}
        />
      ) : (
        <DictionaryTab
          config={payoutConfig}
          queries={rewardPayoutQueries}
          fixed={{ reward: r.id }}
        />
      )}
    </div>
  );
}
