import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { labelOf } from "@/entities/meta";
import {
  clientKinds,
  clientQueries,
  contractQueries,
  leadQueries,
  offerQueries,
} from "@/entities/sales";
import { getErrorMessage, statusOf } from "@/shared/api";
import { Alert, Badge, Card, DateText, Empty, InfoList, Segments } from "@/shared/ui";
import { DictionaryTab, RecordEditButton } from "@/widgets/dictionary";
import { clientConfig, contractConfig, leadConfig, offerConfig } from "./configs";

/** Карточка клиента: контакты и всё, что с ним связано (обращения, КП, договоры). */
export function ClientPage() {
  const id = Number(useParams().id);
  const { data: client, isLoading, error } = clientQueries.useItem(id);
  const [tab, setTab] = useState<"leads" | "offers" | "contracts">("leads");

  if (isLoading) return <Card className="h-40 animate-pulse" />;
  if (error || !client)
    return (
      <Card>
        {statusOf(error) === 404 ? (
          <Empty title="Клиент не найден">Возможно, его удалили.</Empty>
        ) : (
          <Alert>{getErrorMessage(error)}</Alert>
        )}
      </Card>
    );

  return (
    <div className="space-y-4">
      <Link
        to="/sales/clients"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy"
      >
        <ArrowLeft size={16} /> Все клиенты
      </Link>
      <Card>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-head text-xl font-bold text-navy">{client.name}</h2>
            <div className="mt-1 flex items-center gap-2 text-[13px] text-muted">
              <Badge>{labelOf(clientKinds, client.kind)}</Badge>
              добавлен <DateText value={client.created_at} />
            </div>
          </div>
          <RecordEditButton config={clientConfig} queries={clientQueries} item={client} />
        </div>
        <InfoList
          items={[
            ["Контактное лицо", client.contact_name],
            [
              "Телефон",
              client.phone && (
                <a
                  href={`tel:${client.phone.replace(/\s/g, "")}`}
                  className="text-navy hover:text-green"
                >
                  {client.phone}
                </a>
              ),
            ],
            [
              "Email",
              client.email && (
                <a href={`mailto:${client.email}`} className="text-navy hover:text-green">
                  {client.email}
                </a>
              ),
            ],
            ["Адрес", client.address],
            ["Реквизиты", client.requisites],
            ["Другие контакты", client.contacts],
            ["Заметка", client.note],
          ]}
        />
      </Card>
      <Card>
        <Segments
          items={[
            ["leads", "Обращения"],
            ["offers", "КП"],
            ["contracts", "Договоры"],
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === "leads" && (
          <DictionaryTab config={leadConfig} queries={leadQueries} fixed={{ client: id }} />
        )}
        {tab === "offers" && (
          <DictionaryTab config={offerConfig} queries={offerQueries} fixed={{ client: id }} />
        )}
        {tab === "contracts" && (
          <DictionaryTab config={contractConfig} queries={contractQueries} fixed={{ client: id }} />
        )}
      </Card>
    </div>
  );
}
