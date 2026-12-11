import { useState } from "react";
import { UserName } from "@/entities/employee";
import { ProjectLink } from "@/entities/project";
import { siteTone, taskStatuses, type Task } from "@/entities/site";
import { DateText, DueDate, Flag, InfoList, StatusBadge } from "@/shared/ui";
import { TaskStatus } from "./TaskStatus";

export function TaskDetails({ task: initial }: { task: Task }) {
  const [t, setT] = useState(initial);
  const closed = t.status === "done" || t.status === "confirmed";
  return (
    <div>
      <TaskStatus task={t} onChanged={setT} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <StatusBadge options={taskStatuses} tones={siteTone} code={t.status} />
        {t.milestone && <Flag on label="Веха" />}
      </div>
      <InfoList
        items={[
          ["Объект", t.project && <ProjectLink id={t.project} />],
          ["Исполнитель", t.assignee && <UserName id={t.assignee} />],
          ["Участники", t.participants],
          ["Начало", t.start && <DateText value={t.start} />],
          ["Срок", t.due && <DueDate value={t.due} done={closed} />],
          ["Система", t.system],
          ["Зона", t.area],
          ["Описание", t.description],
          ["После задачи", t.depends_on && `№${t.depends_on}`],
          ["Источник", t.source],
          ["Чем подтверждён результат", t.result_source],
          ["Создал", t.created_by && <UserName id={t.created_by} />],
          ["Создана", <DateText value={t.created_at} time />],
        ]}
      />
    </div>
  );
}
