import { ProjectLink } from "@/entities/project";
import { ClientLink, contractStatuses, type Contract } from "@/entities/sales";
import { DateText, InfoList, Money } from "@/shared/ui";
import { SalesStatus } from "./SalesStatus";

export function ContractDetails({ contract: c }: { contract: Contract }) {
  return (
    <InfoList
      items={[
        ["Статус", <SalesStatus options={contractStatuses} code={c.status} />],
        ["Подписан", c.signed_on && <DateText value={c.signed_on} />],
        ["Клиент", c.client && <ClientLink id={c.client} />],
        ["Объект", c.project && <ProjectLink id={c.project} />],
        ["КП", c.offer && `№${c.offer}`],
        ["Сумма договора", c.amount && <Money value={c.amount} />],
        ["Гарантийное удержание", c.retention_pct && `${c.retention_pct} %`],
        ["Обязательства", c.obligations],
        ["Этапы", c.stages],
        ["Условия оплаты", c.pay_terms],
        ["Приложения", c.appendices],
        ["Дополнительные работы", c.extra_works],
        ["Основание доп. работ", c.extra_basis],
        ["Источник подтверждения подписания", c.sign_source],
      ]}
    />
  );
}
