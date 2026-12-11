import { useState } from "react";
import { UserName } from "@/entities/employee";
import {
  contactQueries,
  objectDocumentQueries,
  objectSystemQueries,
  locationQueries,
  obstacleQueries,
  passportQueries,
  passportStatuses,
  projectTone,
} from "@/entities/project";
import { getErrorMessage, statusOf } from "@/shared/api";
import { Alert, DateText, Empty, InfoList, Segments, StatusBadge } from "@/shared/ui";
import { DictionaryTab, RecordCreateButton, RecordEditButton } from "@/widgets/dictionary";
import {
  contactConfig,
  locationConfig,
  objectDocumentConfig,
  objectSystemConfig,
  obstacleConfig,
  passportConfig,
} from "../scoped";

type Sub = "contacts" | "systems" | "locations" | "obstacles" | "documents";

const subs: [Sub, string][] = [
  ["contacts", "Контакты"],
  ["systems", "Инженерные системы"],
  ["locations", "Помещения и зоны"],
  ["obstacles", "Препятствия"],
  ["documents", "Документы"],
];

/** Паспорт объекта: сведения и связанные списки. Нужен открытый раздел «Паспорт». */
export function PassportTab({ project }: { project: number }) {
  const { data, isLoading, error } = passportQueries.useList({ project });
  const [sub, setSub] = useState<Sub>("contacts");
  const fixed = { project };

  if (isLoading) return <div className="h-32 animate-pulse rounded-ctl bg-surface2" />;
  if (error)
    return statusOf(error) === 403 ? (
      <Empty title="Раздел «Паспорт» закрыт">
        Его открывает основатель на вкладке «Доступ к разделам».
      </Empty>
    ) : (
      <Alert>{getErrorMessage(error)}</Alert>
    );

  const p = data?.results[0];
  return (
    <div className="space-y-5">
      {p ? (
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <StatusBadge options={passportStatuses} tones={projectTone} code={p.status} />
            {p.status_date && (
              <span className="text-sm text-muted">
                с <DateText value={p.status_date} />
                {p.status_source && ` · ${p.status_source}`}
              </span>
            )}
            <div className="ml-auto">
              <RecordEditButton config={passportConfig} queries={passportQueries} item={p} />
            </div>
          </div>
          <InfoList
            items={[
              ["Заказчик", p.customer],
              ["Адрес", p.address],
              ["Программа", p.program],
              ["Генеральный подрядчик", p.general_contractor],
              ["Проектная организация", p.design_org],
              ["Исполнитель ППР", p.ppr_contractor],
              ["Класс пожарной опасности", p.fire_class],
              ["Состав объекта", p.composition],
              ["Этажность", p.floors],
              ["Высота помещений", p.room_heights],
              ["Помещения слаботочных систем", p.lowcurrent_rooms],
              ["Климат", p.climate],
              ["Руководитель", p.manager && <UserName id={p.manager} />],
              [
                "Сроки по плану",
                (p.planned_start || p.planned_end) && (
                  <>
                    <DateText value={p.planned_start} /> — <DateText value={p.planned_end} />
                  </>
                ),
              ],
              [
                "Сроки фактически",
                (p.actual_start || p.actual_end) && (
                  <>
                    <DateText value={p.actual_start} /> — <DateText value={p.actual_end} />
                  </>
                ),
              ],
              ["Обновлён", <DateText value={p.updated_at} time />],
            ]}
          />
        </div>
      ) : (
        <Empty title="Паспорт не заполнен">
          <div className="mt-3">
            <RecordCreateButton config={passportConfig} queries={passportQueries} fixed={fixed}>
              Заполнить паспорт
            </RecordCreateButton>
          </div>
        </Empty>
      )}
      <div>
        <Segments items={subs} value={sub} onChange={setSub} />
        {sub === "contacts" && (
          <DictionaryTab config={contactConfig} queries={contactQueries} fixed={fixed} />
        )}
        {sub === "systems" && (
          <DictionaryTab config={objectSystemConfig} queries={objectSystemQueries} fixed={fixed} />
        )}
        {sub === "locations" && <LocationsTab project={project} />}
        {sub === "obstacles" && (
          <DictionaryTab config={obstacleConfig} queries={obstacleQueries} fixed={fixed} />
        )}
        {sub === "documents" && (
          <DictionaryTab
            config={objectDocumentConfig}
            queries={objectDocumentQueries}
            fixed={fixed}
          />
        )}
      </div>
    </div>
  );
}

function LocationsTab({ project }: { project: number }) {
  const [config] = useState(() => locationConfig(project));
  return <DictionaryTab config={config} queries={locationQueries} fixed={{ project }} />;
}
