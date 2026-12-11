import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { planItemQueries } from "@/entities/plan";
import { UserName } from "@/entities/employee";
import {
  accessQueries,
  designStageQueries,
  estimateQueries,
  memberQueries,
  projectQueries,
  projectStatuses,
  projectTone,
} from "@/entities/project";
import { ClientLink } from "@/entities/sales";
import { usePermission } from "@/entities/session";
import {
  blockerQueries,
  commentQueries,
  designQueries,
  documentQueries,
  eventQueries,
  inputItemQueries,
  mobItemQueries,
  projectStateQueries,
  ptoQueries,
  remarkQueries,
  stageQueries,
  taskQueries,
} from "@/entities/site";
import { getErrorMessage, statusOf } from "@/shared/api";
import { Alert, Card, DateText, Empty, InfoList, Money, Segments, StatusBadge } from "@/shared/ui";
import { DictionaryTab, RecordEditButton } from "@/widgets/dictionary";
import {
  blockerConfig,
  commentConfig,
  designConfig,
  documentConfig,
  inputConfig,
  mobConfig,
  projectEventConfig,
  ptoConfig,
  remarkConfig,
  stageConfig,
  stateConfig,
  taskConfig,
} from "@/widgets/site-work";
import { planItemConfig } from "@/widgets/work-plan";
import { projectConfig } from "./configs";
import { accessConfig, designStageConfig, estimateConfig, memberConfig } from "./scoped";
import { PassportTab } from "./ui/PassportTab";
import { ProjectFiles } from "./ui/ProjectFiles";
import { ProjectSummary } from "./ui/ProjectSummary";

type Tab = "overview" | "passport" | "work" | "docs" | "members" | "history" | "access";

/** Вложенные вкладки: каждая — список с фиксированным объектом. */
function SubTabs({ items }: { items: [string, string, () => ReactNode][] }) {
  const [key, setKey] = useState(items[0][0]);
  const current = items.find(([k]) => k === key) ?? items[0];
  return (
    <>
      <Segments
        items={items.map(([k, label]) => [k, label] as [string, string])}
        value={key}
        onChange={setKey}
      />
      {current[2]()}
    </>
  );
}

const range = (from: string | null, to: string | null) =>
  (from || to) && (
    <>
      <DateText value={from} /> — <DateText value={to} />
    </>
  );

/** Карточка объекта: сведения, паспорт, работы, документы, участники, история, доступ. */
export function ProjectPage() {
  const id = Number(useParams().id);
  const { data: p, isLoading, error } = projectQueries.useItem(id);
  const canAccess = usePermission("access.manage");
  const [tab, setTab] = useState<Tab>("overview");
  const fixed = { project: id };

  if (isLoading) return <Card className="h-40 animate-pulse" />;
  if (error || !p)
    return (
      <Card>
        {statusOf(error) === 404 ? (
          <Empty title="Объект не найден">Возможно, его удалили или он вам не виден.</Empty>
        ) : (
          <Alert>{getErrorMessage(error)}</Alert>
        )}
      </Card>
    );

  const tabs: [Tab, string][] = [
    ["overview", "Сводка"],
    ["passport", "Паспорт"],
    ["work", "Работы"],
    ["docs", "Документы"],
    ["members", "Участники"],
    ["history", "История"],
    ...(canAccess ? ([["access", "Доступ к разделам"]] as [Tab, string][]) : []),
  ];

  return (
    <div className="space-y-4">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy"
      >
        <ArrowLeft size={16} /> Все объекты
      </Link>
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {p.code && <span className="font-mono text-sm text-muted">{p.code}</span>}
              <StatusBadge options={projectStatuses} tones={projectTone} code={p.status} />
            </div>
            <h2 className="mt-1 font-head text-xl font-bold text-navy">{p.name}</h2>
            {p.status_reason && <p className="mt-1 text-sm text-warn">{p.status_reason}</p>}
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
              {p.customer && (
                <span>
                  Заказчик: <span className="text-ink">{p.customer}</span>
                </span>
              )}
              {p.address && <span>{p.address}</span>}
              {p.pm && (
                <span>
                  Руководитель:{" "}
                  <span className="text-ink">
                    <UserName id={p.pm} />
                  </span>
                </span>
              )}
            </div>
          </div>
          <RecordEditButton config={projectConfig} queries={projectQueries} item={p} />
        </div>
      </Card>
      <Card>
        <Segments items={tabs} value={tab} onChange={setTab} />
        {tab === "overview" && (
          <div className="space-y-4">
            <ProjectSummary id={id} />
            <InfoList
              items={[
                ["Клиент", p.client && <ClientLink id={p.client} />],
                ["Контакт на объекте", p.site_contact],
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
                ["Обновлён", <DateText value={p.updated_at} time />],
              ]}
            />
            <ProjectFiles project={p} />
          </div>
        )}
        {tab === "passport" && <PassportTab project={id} />}
        {tab === "work" && (
          <SubTabs
            items={[
              [
                "plan",
                "План работ",
                () => (
                  <DictionaryTab config={planItemConfig} queries={planItemQueries} fixed={fixed} />
                ),
              ],
              [
                "tasks",
                "Задачи",
                () => <DictionaryTab config={taskConfig} queries={taskQueries} fixed={fixed} />,
              ],
              [
                "blockers",
                "Блокеры",
                () => (
                  <DictionaryTab config={blockerConfig} queries={blockerQueries} fixed={fixed} />
                ),
              ],
              [
                "state",
                "Состояние",
                () => (
                  <DictionaryTab config={stateConfig} queries={projectStateQueries} fixed={fixed} />
                ),
              ],
              [
                "stages",
                "Этапы",
                () => <DictionaryTab config={stageConfig} queries={stageQueries} fixed={fixed} />,
              ],
              [
                "inputs",
                "Исходные данные",
                () => (
                  <DictionaryTab config={inputConfig} queries={inputItemQueries} fixed={fixed} />
                ),
              ],
              [
                "mob",
                "Мобилизация",
                () => <DictionaryTab config={mobConfig} queries={mobItemQueries} fixed={fixed} />,
              ],
              [
                "remarks",
                "Замечания",
                () => <DictionaryTab config={remarkConfig} queries={remarkQueries} fixed={fixed} />,
              ],
            ]}
          />
        )}
        {tab === "docs" && (
          <SubTabs
            items={[
              [
                "documents",
                "Документы",
                () => (
                  <DictionaryTab config={documentConfig} queries={documentQueries} fixed={fixed} />
                ),
              ],
              [
                "estimates",
                "Сметы",
                () => (
                  <DictionaryTab config={estimateConfig} queries={estimateQueries} fixed={fixed} />
                ),
              ],
              [
                "design",
                "Проектирование",
                () => <DictionaryTab config={designConfig} queries={designQueries} fixed={fixed} />,
              ],
              [
                "drawings",
                "Чертежи по стадиям",
                () => (
                  <DictionaryTab
                    config={designStageConfig}
                    queries={designStageQueries}
                    fixed={fixed}
                  />
                ),
              ],
              [
                "pto",
                "ПТО",
                () => <DictionaryTab config={ptoConfig} queries={ptoQueries} fixed={fixed} />,
              ],
            ]}
          />
        )}
        {tab === "members" && (
          <DictionaryTab config={memberConfig} queries={memberQueries} fixed={fixed} />
        )}
        {tab === "history" && (
          <SubTabs
            items={[
              [
                "comments",
                "Комментарии",
                () => (
                  <DictionaryTab config={commentConfig} queries={commentQueries} fixed={fixed} />
                ),
              ],
              [
                "events",
                "События",
                () => (
                  <DictionaryTab config={projectEventConfig} queries={eventQueries} fixed={fixed} />
                ),
              ],
            ]}
          />
        )}
        {tab === "access" && canAccess && (
          <DictionaryTab config={accessConfig} queries={accessQueries} fixed={fixed} />
        )}
      </Card>
    </div>
  );
}
