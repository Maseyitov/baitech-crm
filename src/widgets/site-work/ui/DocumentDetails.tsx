import { useState } from "react";
import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { ProjectLink } from "@/entities/project";
import {
  docDirections,
  docKinds,
  docStatuses,
  ptoKinds,
  ptoStatuses,
  siteTone,
  type ProjectDocument,
  type PtoItem,
} from "@/entities/site";
import { Badge, DateText, DueDate, InfoList, StatusBadge } from "@/shared/ui";
import { FileBlock } from "./FileBlock";

export function DocumentDetails({ doc: initial }: { doc: ProjectDocument }) {
  const [d, setD] = useState(initial);
  return (
    <div>
      <FileBlock
        resource="documents"
        id={d.id}
        file={d.file}
        editPerm="projects.edit"
        onUploaded={(file) => setD({ ...d, file })}
      />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <StatusBadge options={docStatuses} tones={siteTone} code={d.status} />
        {d.is_fin && <Badge tone="warn">Финансовый</Badge>}
      </div>
      <InfoList
        items={[
          ["Объект", <ProjectLink id={d.project} />],
          ["Вид", labelOf(docKinds, d.kind)],
          ["Направление", labelOf(docDirections, d.direction)],
          ["Номер", d.number],
          ["Дата", d.doc_date && <DateText value={d.doc_date} />],
          ["Кому / от кого", d.recipient],
          ["Способ отправки", d.method],
          ["Подтверждение получения", d.receipt_source],
          ["Ответ до", d.reply_due && <DueDate value={d.reply_due} done={d.status !== "wait"} />],
          ["Система", d.system],
          ["Версия", d.version],
          ["Подписанты", d.signers],
          ["Подпись проверил", d.sign_checked_by],
          ["Основание", d.sign_basis],
          ["Ответственный", d.responsible && <UserName id={d.responsible} />],
          ["Загрузил", d.uploaded_by && <UserName id={d.uploaded_by} />],
          ["Загружен", <DateText value={d.uploaded_at} time />],
        ]}
      />
    </div>
  );
}

export function PtoDetails({ item: initial }: { item: PtoItem }) {
  const [p, setP] = useState(initial);
  return (
    <div>
      <FileBlock
        resource="pto-items"
        id={p.id}
        file={p.file}
        editPerm="passport.edit"
        onUploaded={(file) => setP({ ...p, file })}
      />
      <div className="mb-3">
        <StatusBadge options={ptoStatuses} tones={siteTone} code={p.status} />
      </div>
      <InfoList
        items={[
          ["Объект", <ProjectLink id={p.project} />],
          ["Вид", labelOf(ptoKinds, p.kind)],
          ["Система", p.system],
          ["Готов", p.ready_on && <DateText value={p.ready_on} />],
          ["Готов (источник)", p.ready_source],
          ["Передан", p.handed_on && <DateText value={p.handed_on} />],
          ["Передан (источник)", p.handed_source],
          ["Принят", p.accepted_on && <DateText value={p.accepted_on} />],
          ["Принят (источник)", p.accepted_source],
          ["Замечания", p.remarks],
          ["Заметка", p.note],
        ]}
      />
    </div>
  );
}
