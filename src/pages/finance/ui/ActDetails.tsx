import { useState } from "react";
import { actForms, actLineQueries, actStatuses, type Act } from "@/entities/finance";
import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { DictionaryTab } from "@/widgets/dictionary";
import { actLineConfig } from "../nested";
import { ActComments } from "./ActComments";
import { ProjectLink } from "@/entities/project";
import { DateText, InfoList, Money, Segments } from "@/shared/ui";
import { Status } from "./cells";

export function ActDetails({ act }: { act: Act }) {
  const [tab, setTab] = useState<"info" | "lines" | "comments">("info");
  return (
    <div>
      <Segments
        items={[
          ["info", "Сведения"],
          ["lines", "Строки акта"],
          ["comments", "Комментарии"],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "info" && (
        <InfoList
          items={[
            ["Объект", <ProjectLink id={act.project} />],
            ["Договор", act.contract && `№${act.contract}`],
            ["Форма", labelOf(actForms, act.form)],
            ["Статус", <Status options={actStatuses} code={act.status} />],
            ["Период", act.period],
            ["Дата акта", <DateText value={act.acted_on} />],
            ["Сумма", <Money value={act.amount} />],
            ["Удержание", <Money value={act.retention} />],
            ["Источник приёмки", act.accept_source],
            ["Основание превышения объёма", act.over_basis],
            ["Замечания", act.remarks],
            ["Создан", <DateText value={act.created_at} time />],
            ["Автор", act.created_by && <UserName id={act.created_by} />],
          ]}
        />
      )}
      {tab === "lines" && (
        <DictionaryTab config={actLineConfig} queries={actLineQueries} fixed={{ act: act.id }} />
      )}
      {tab === "comments" && <ActComments act={act.id} />}
    </div>
  );
}
