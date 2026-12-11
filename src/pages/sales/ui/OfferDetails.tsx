import { useState } from "react";
import { UserName } from "@/entities/employee";
import { currencies } from "@/entities/finance";
import { labelOf } from "@/entities/meta";
import { ProjectLink } from "@/entities/project";
import {
  ClientLink,
  offerLineQueries,
  offerQueries,
  offerStatuses,
  type Offer,
} from "@/entities/sales";
import { Badge, DateText, InfoList, Segments } from "@/shared/ui";
import { DictionaryTab } from "@/widgets/dictionary";
import { offerLineConfig } from "../nested";
import { OfferActions } from "./OfferActions";
import { SalesStatus } from "./SalesStatus";

function Versions({ offer, onPick }: { offer: Offer; onPick: (o: Offer) => void }) {
  const { data } = offerQueries.useList({
    root: offer.root ?? offer.id,
    ordering: "-version",
    page_size: 50,
  });
  const list = data?.results ?? [];
  if (list.length < 2) return <p className="text-sm text-muted">Других версий нет.</p>;
  return (
    <ul className="divide-y divide-line rounded-ctl border border-line">
      {list.map((v) => (
        <li key={v.id}>
          <button
            type="button"
            disabled={v.id === offer.id}
            onClick={() => onPick(v)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-surface2 disabled:cursor-default disabled:bg-accent-soft/40"
          >
            <span className="font-medium">
              Версия {v.version}
              {v.id === offer.id && " (открыта)"}
            </span>
            <span className="flex items-center gap-3">
              <DateText value={v.created_at} />
              <SalesStatus options={offerStatuses} code={v.status} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function OfferDetails({ offer: initial }: { offer: Offer }) {
  // После действия сервер возвращает КП (или новую версию) — показываем его.
  const [offer, setOffer] = useState(initial);
  const [tab, setTab] = useState<"info" | "lines" | "versions">("lines");
  return (
    <div>
      <OfferActions offer={offer} onChanged={setOffer} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="font-head text-[15px] font-bold text-navy">{offer.title}</span>
        <SalesStatus options={offerStatuses} code={offer.status} />
        {offer.in_plan && <Badge tone="ok">В плане продаж</Badge>}
        {offer.version > 1 && <Badge>версия {offer.version}</Badge>}
      </div>
      <Segments
        items={[
          ["lines", "Позиции"],
          ["info", "Сведения"],
          ["versions", "Версии"],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "lines" && (
        <DictionaryTab
          key={offer.id}
          config={offerLineConfig}
          queries={offerLineQueries}
          fixed={{ offer: offer.id }}
        />
      )}
      {tab === "info" && (
        <InfoList
          items={[
            ["Клиент", offer.client && <ClientLink id={offer.client} />],
            ["Объект", offer.project && <ProjectLink id={offer.project} />],
            ["Ответственный", offer.responsible && <UserName id={offer.responsible} />],
            ["Согласовал", offer.approved_by && <UserName id={offer.approved_by} />],
            ["Валюта", labelOf(currencies, offer.currency)],
            ["Действует до", offer.valid_until && <DateText value={offer.valid_until} />],
            ["Сроки поставки", offer.terms_delivery],
            ["Условия оплаты", offer.terms_pay],
            ["Отправлено", offer.sent_on && <DateText value={offer.sent_on} />],
            ["Способ отправки", offer.sent_method],
            ["Получено клиентом", offer.received_on && <DateText value={offer.received_on} />],
            ["Отправленный файл", offer.sent_file],
            ["Заметка", offer.note],
            ["Создано", <DateText value={offer.created_at} time />],
          ]}
        />
      )}
      {tab === "versions" && <Versions offer={offer} onPick={setOffer} />}
    </div>
  );
}
