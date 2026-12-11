import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import {
  crewCompanyQueries,
  crewMemberQueries,
  crewQueries,
  projectTeamQueries,
  teamPaymentQueries,
} from "@/entities/crew";
import { UserName } from "@/entities/employee";
import { usePermission } from "@/entities/session";
import { getErrorMessage, statusOf } from "@/shared/api";
import { Alert, Card, DateText, Empty, Segments } from "@/shared/ui";
import { DictionaryTab, RecordEditButton } from "@/widgets/dictionary";
import {
  companyConfig,
  crewConfig,
  memberConfig,
  projectTeamConfig,
  teamPaymentConfig,
} from "./configs";

type Tab = "members" | "companies" | "projects" | "payments";

/** Карточка команды: состав, сторонние компании, объекты и выплаты. */
export function CrewPage() {
  const id = Number(useParams().id);
  const { data: crew, isLoading, error } = crewQueries.useItem(id);
  const canPay = usePermission("fin.crewpay");
  const [tab, setTab] = useState<Tab>("members");
  const members = useMemo(() => memberConfig(id), [id]);

  if (isLoading) return <Card className="h-40 animate-pulse" />;
  if (error || !crew)
    return (
      <Card>
        {statusOf(error) === 404 ? (
          <Empty title="Команда не найдена">Возможно, её удалили.</Empty>
        ) : (
          <Alert>{getErrorMessage(error)}</Alert>
        )}
      </Card>
    );

  const tabs: [Tab, string][] = [
    ["members", "Состав"],
    ["companies", "Компании"],
    ["projects", "Объекты"],
    ...(canPay ? ([["payments", "Выплаты"]] as [Tab, string][]) : []),
  ];

  return (
    <div className="space-y-4">
      <Link
        to="/teams/crews"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy"
      >
        <ArrowLeft size={16} /> Все команды
      </Link>
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-head text-xl font-bold text-navy">{crew.name}</h2>
            {crew.specialty && <p className="mt-1 text-sm">{crew.specialty}</p>}
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
              <span>
                Руководитель:{" "}
                <span className="text-ink">
                  <UserName id={crew.chief} />
                </span>
              </span>
              <span>
                Создана <DateText value={crew.created_at} />
              </span>
              <span>Объектов: {crew.projects.length}</span>
            </div>
          </div>
          <RecordEditButton config={crewConfig} queries={crewQueries} item={crew} />
        </div>
      </Card>
      <Card>
        <Segments items={tabs} value={tab} onChange={setTab} />
        {tab === "members" && (
          <DictionaryTab config={members} queries={crewMemberQueries} fixed={{ group: id }} />
        )}
        {tab === "companies" && (
          <DictionaryTab
            config={companyConfig}
            queries={crewCompanyQueries}
            fixed={{ group: id }}
          />
        )}
        {tab === "projects" && (
          <DictionaryTab
            config={projectTeamConfig}
            queries={projectTeamQueries}
            fixed={{ team: id }}
          />
        )}
        {tab === "payments" && canPay && (
          <DictionaryTab
            config={teamPaymentConfig}
            queries={teamPaymentQueries}
            fixed={{ team: id }}
          />
        )}
      </Card>
    </div>
  );
}
