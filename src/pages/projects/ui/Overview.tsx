import { UserName } from "@/entities/employee";
import { ClientLink } from "@/entities/sales";
import { Card, CardTitle, DateText, InfoList, Money } from "@/shared/ui";
import { useProject } from "../model/context";
import { ObjectGlance } from "./ObjectGlance";
import { ProjectFiles } from "./ProjectFiles";
import { ProjectSummary } from "./ProjectSummary";
import { StateBlock } from "./StateBlock";

const range = (from: string | null, to: string | null) =>
  (from || to) && (
    <>
      <DateText value={from} /> — <DateText value={to} />
    </>
  );

/** Вкладка «Главное»: ход проекта, паспорт коротко, цена, документы. */
export function ProjectOverview() {
  const p = useProject();
  return (
    <>
      <StateBlock project={p.id} />
      <ObjectGlance project={p} />
      <Card>
        <CardTitle>Ход работ</CardTitle>
        <ProjectSummary id={p.id} />
      </Card>
      <Card>
        <CardTitle>Сведения</CardTitle>
        <InfoList
          items={[
            ["Клиент", p.client && <ClientLink id={p.client} />],
            ["Сроки по плану", range(p.plan_start, p.plan_end)],
            ["Сроки фактически", range(p.fact_start, p.fact_end)],
            [
              "Сметная стоимость",
              p.estimated_price !== undefined && (
                <Money value={p.estimated_price} currency={p.currency} />
              ),
            ],
            [
              "Фактическая стоимость",
              p.actual_price !== undefined && (
                <Money value={p.actual_price} currency={p.currency} />
              ),
            ],
            ["Базовый план", p.base_locked ? "Зафиксирован" : "Не зафиксирован"],
            ["Создал", p.created_by && <UserName id={p.created_by} />],
            ["Создан", <DateText value={p.created_at} time />],
          ]}
        />
        <div className="mt-4">
          <ProjectFiles project={p} />
        </div>
      </Card>
    </>
  );
}
