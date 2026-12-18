import { useState } from "react";
import { toast } from "sonner";
import { currencies } from "@/entities/finance";
import { ProjectLink } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { purchaseQueries, type Purchase } from "@/entities/supply";
import { getErrorMessage } from "@/shared/api";
import { formatQty } from "@/shared/lib/qty";
import { Alert, BkTable, Card, formPayload, FormCard, Td, type FormSpec } from "@/shared/ui";
import { useSupplyData, useSupplyFilters } from "./data";
import { fmtDate, today } from "./format";
import type { ReqRow } from "./lib";
import { FilterBar, StatusPill, SupplyShell } from "./ui/kit";

const reqLabel = ({ r }: ReqRow) => `№${r.id} — ${r.title} (${formatQty(r.quantity, r.unit)})`;

function PurchaseForm({ rows, close }: { rows: ReqRow[]; close: () => void }) {
  const create = purchaseQueries.useCreate();
  const canPrice = usePermission("finance.view");
  const open = rows.filter((x) => x.r.approved && !x.r.cancelled);
  const fields: FormSpec[] = [
    {
      name: "request",
      label: "Заявка (согласованная)",
      type: "select",
      options: open.map((x) => ({ code: String(x.r.id), label: reqLabel(x) })),
      required: true,
      ref: true,
    },
    { name: "quantity", label: "Сколько заказано", type: "number", required: true },
    { name: "ordered_at", label: "Дата заказа", type: "date", initial: today() },
    { name: "supplier", label: "Поставщик" },
    ...(canPrice
      ? ([
          { name: "price", label: "Цена", type: "money" },
          {
            name: "currency",
            label: "Валюта",
            type: "select",
            options: currencies,
            empty: null,
            initial: "KGS",
          },
        ] as FormSpec[])
      : []),
    { name: "source", label: "Источник (счёт, звонок)" },
  ];
  const [error, setError] = useState<unknown>(null);
  return (
    <FormCard
      variant="box"
      fields={fields}
      submit="Записать"
      pending={create.isPending}
      error={error}
      errorText={getErrorMessage}
      onSubmit={async (v) => {
        try {
          await create.mutateAsync(formPayload(fields, v) as Partial<Purchase>);
          toast.success("Закупка записана");
          setError(null);
          close();
          return true;
        } catch (e) {
          setError(e);
          return false;
        }
      }}
    />
  );
}

export function PurchasesTab() {
  const canEdit = usePermission("supply.edit");
  const { rows, purchases, loading, error } = useSupplyData();
  const f = useSupplyFilters();
  const byId = new Map(rows.map((x) => [x.r.id, x]));
  const text = (x: ReqRow) => [x.r.title, ...x.purchases.flatMap((p) => [p.supplier, p.source])];
  const shown = purchases.filter((p) => {
    const row = byId.get(p.request);
    return row && f.passes(row, [row.r.title, p.supplier, p.source]);
  });

  return (
    <SupplyShell
      add={
        canEdit
          ? {
              label: "+ Записать закупку",
              form: (close) => <PurchaseForm rows={rows} close={close} />,
            }
          : undefined
      }
      hint={{
        id: "supply_orders",
        what: "Закупка: сколько заказали у поставщика по согласованной заявке.",
        todo: "Сначала согласуйте заявку на вкладке «Заявки», потом запишите закупку.",
      }}
    >
      <Card>
        <FilterBar f={f} rows={rows} text={text} />
        {!!error && <Alert>{getErrorMessage(error)}</Alert>}
        <BkTable
          head={[
            "Дата заказа",
            "Позиция",
            "Объект",
            "Заказано",
            "Поставщик",
            "Цена",
            "Источник",
            "Статус заявки",
          ]}
          right={[3, 5]}
          hasRows={shown.length > 0}
          empty={loading ? "Загрузка…" : "Закупок пока нет"}
          emptySub={!loading && "Согласуйте заявку и запишите, сколько заказали у поставщика."}
        >
          {shown.map((p) => {
            const row = byId.get(p.request)!;
            return (
              <tr key={p.id} className="pop-in">
                <Td className="text-[13px] whitespace-nowrap">{fmtDate(p.ordered_at)}</Td>
                <Td className="min-w-[150px]">
                  <b>{row.r.title}</b>
                </Td>
                <Td>
                  <ProjectLink id={row.r.project} />
                </Td>
                <Td right>
                  <span className="whitespace-nowrap">{formatQty(p.quantity, row.r.unit)}</span>
                </Td>
                <Td>{p.supplier || "—"}</Td>
                <Td right>
                  {p.price != null ? (
                    <span className="whitespace-nowrap">
                      {formatQty(p.price)} {p.currency}
                    </span>
                  ) : (
                    "—"
                  )}
                </Td>
                <Td className="text-[13px]">{p.source || "—"}</Td>
                <Td>
                  <StatusPill status={row.status} />
                </Td>
              </tr>
            );
          })}
        </BkTable>
      </Card>
    </SupplyShell>
  );
}
