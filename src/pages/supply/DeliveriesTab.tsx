import { useState } from "react";
import { toast } from "sonner";
import { ProjectLink } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { deliveryQueries, useAcceptDelivery, type Delivery } from "@/entities/supply";
import { getErrorMessage } from "@/shared/api";
import { compareQty, formatQty } from "@/shared/lib/qty";
import {
  Alert,
  Badge,
  BkTable,
  Button,
  Card,
  formPayload,
  FormCard,
  Input,
  Td,
  type FormSpec,
} from "@/shared/ui";
import { useSupplyData, useSupplyFilters } from "./data";
import { fmtDate, today } from "./format";
import type { ReqRow } from "./lib";
import { FilterBar, SupplyShell } from "./ui/kit";
import { Sub } from "./ui/Sub";

const QTY = /^\d{1,13}([.,]\d{1,3})?$/;

function ShipForm({ rows, close }: { rows: ReqRow[]; close: () => void }) {
  const create = deliveryQueries.useCreate();
  const open = rows.filter((x) => x.r.approved && !x.r.cancelled);
  const fields: FormSpec[] = [
    {
      name: "request",
      label: "Заявка",
      type: "select",
      options: open.map((x) => ({
        code: String(x.r.id),
        label: `№${x.r.id} — ${x.r.title} (заказано ${formatQty(x.ordered, x.r.unit)})`,
      })),
      required: true,
      ref: true,
    },
    { name: "quantity", label: "Сколько отгружено", type: "number", required: true },
    { name: "shipped_at", label: "Дата отгрузки", type: "date", initial: today() },
    { name: "carrier", label: "Перевозчик" },
    { name: "trip", label: "Рейс" },
    { name: "vehicle", label: "Автомобиль" },
    { name: "waybill", label: "Накладная" },
    { name: "from_addr", label: "Откуда" },
    { name: "to_addr", label: "Куда" },
    { name: "receiver", label: "Получатель" },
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
          await create.mutateAsync(formPayload(fields, v) as Partial<Delivery>);
          toast.success("Отгрузка записана");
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

/** Приёмка прямо в строке: сколько приняли, брак, источник — как у бэкенда. */
function AcceptRow({ d }: { d: Delivery }) {
  const accept = useAcceptDelivery();
  const [received, setReceived] = useState(
    formatQty(d.quantity).replace(/\s/g, "").replace(",", "."),
  );
  const [defect, setDefect] = useState("0");
  const [source, setSource] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = received.trim().replace(",", ".");
    const b = (defect.trim() || "0").replace(",", ".");
    if (!QTY.test(r) || !QTY.test(b))
      return toast.error("Количество — число, до 3 знаков после точки");
    if (compareQty(r, d.quantity) > 0) return toast.error("Принято больше, чем отгружено");
    const short = compareQty(r, d.quantity) < 0 || compareQty(b, "0") > 0;
    if (short && !source.trim())
      return toast.error("При недостаче или браке укажите источник приёмки");
    accept.mutate(
      { id: d.id, data: { received: r, defect: b, accept_source: source.trim() } },
      {
        onSuccess: () => toast.success("Поставка принята"),
        onError: (x) => toast.error(getErrorMessage(x)),
      },
    );
  };
  return (
    <form onSubmit={submit} className="flex min-w-[370px] flex-wrap items-center gap-1.5">
      <Input
        aria-label="Принято"
        inputMode="decimal"
        value={received}
        onChange={(e) => setReceived(e.target.value)}
        className="w-[72px]"
      />
      <Input
        aria-label="Брак"
        placeholder="Брак"
        inputMode="decimal"
        value={defect}
        onChange={(e) => setDefect(e.target.value)}
        className="w-[60px]"
      />
      <Input
        aria-label="Источник приёмки"
        placeholder="Источник приёмки"
        value={source}
        onChange={(e) => setSource(e.target.value)}
        className="w-[120px]"
      />
      <Button type="submit" size="sm" variant="primary" disabled={accept.isPending}>
        Принять
      </Button>
    </form>
  );
}

export function DeliveriesTab() {
  const canEdit = usePermission("supply.edit");
  const { rows, deliveries, loading, error } = useSupplyData();
  const f = useSupplyFilters();
  const byId = new Map(rows.map((x) => [x.r.id, x]));
  const dText = (d: Delivery) => [
    d.carrier,
    d.trip,
    d.vehicle,
    d.waybill,
    d.from_addr,
    d.to_addr,
    d.receiver,
  ];
  const text = (x: ReqRow) => [x.r.title, ...x.deliveries.flatMap(dText)];
  const shown = deliveries.filter((d) => {
    const row = byId.get(d.request);
    return row && f.passes(row, [row.r.title, ...dText(d)]);
  });

  return (
    <SupplyShell
      add={
        canEdit
          ? {
              label: "+ Записать отгрузку",
              form: (close) => <ShipForm rows={rows} close={close} />,
            }
          : undefined
      }
      hint={{
        id: "supply_deliveries",
        what: "Поставка: партия, которую отгрузили на объект. Её нужно принять.",
        todo: "Когда привезли, нажмите «Принять» и укажите, сколько реально приняли. Если меньше, разница останется в «Не хватает».",
      }}
    >
      <Card>
        <FilterBar f={f} rows={rows} text={text} />
        {!!error && <Alert>{getErrorMessage(error)}</Alert>}
        <BkTable
          head={[
            "Дата отгрузки",
            "Позиция",
            "Объект",
            "Перевозка",
            "Отгружено",
            "Принято",
            "Состояние",
          ]}
          right={[4, 5]}
          hasRows={shown.length > 0}
          empty={loading ? "Загрузка…" : "Поставок пока нет"}
          emptySub={
            !loading && "Когда заказанное отгрузят на объект, запишите отгрузку, потом примите её."
          }
        >
          {shown.map((d) => {
            const row = byId.get(d.request)!;
            const unit = row.r.unit;
            const partial = d.accepted_at && compareQty(d.received ?? "0", d.quantity) < 0;
            return (
              <tr key={d.id} className="pop-in">
                <Td className="text-[13px] whitespace-nowrap">{fmtDate(d.shipped_at)}</Td>
                <Td className="min-w-[150px]">
                  <b>{row.r.title}</b>
                </Td>
                <Td>
                  <ProjectLink id={row.r.project} />
                </Td>
                <Td className="min-w-[160px] text-[13px]">
                  {[d.carrier, d.trip, d.vehicle].filter(Boolean).join(" ") || "—"}
                  {d.waybill && <Sub>№ {d.waybill}</Sub>}
                  {(d.from_addr || d.to_addr) && (
                    <Sub>
                      {d.from_addr} → {d.to_addr}
                    </Sub>
                  )}
                  <Sub>{d.receiver}</Sub>
                </Td>
                <Td right>
                  <span className="whitespace-nowrap">{formatQty(d.quantity, unit)}</span>
                </Td>
                <Td right>
                  {d.accepted_at ? (
                    <span className="whitespace-nowrap">{formatQty(d.received, unit)}</span>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                  {d.defect != null && compareQty(d.defect, "0") > 0 && (
                    <Sub>брак {formatQty(d.defect)}</Sub>
                  )}
                </Td>
                <Td>
                  {d.accepted_at ? (
                    <Badge tone={partial ? "warn" : "ok"}>
                      {partial ? "Принято не полностью" : "Принято"}
                    </Badge>
                  ) : canEdit ? (
                    <AcceptRow d={d} />
                  ) : (
                    <Badge tone="warn">В пути</Badge>
                  )}
                </Td>
              </tr>
            );
          })}
        </BkTable>
      </Card>
    </SupplyShell>
  );
}
