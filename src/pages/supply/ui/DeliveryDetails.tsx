import { useState, type FormEvent } from "react";
import { CheckCheck, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { UserName } from "@/entities/employee";
import { usePermission } from "@/entities/session";
import { RequestName, useAcceptDelivery, type AcceptInput, type Delivery } from "@/entities/supply";
import { getErrorMessage } from "@/shared/api";
import { addQty, compareQty, formatQty } from "@/shared/lib/qty";
import { Alert, Button, DateText, Field, Input, InfoList } from "@/shared/ui";
import { DeliveryState } from "./cells";

const QTY = /^\d{1,13}([.,]\d{1,3})?$/;

/**
 * Приёмка: можно принять меньше отгруженного; принятое + брак не больше отгруженного;
 * при недостаче или браке обязателен источник приёмки (проверяет и сервер).
 */
function AcceptForm({ delivery, onDone }: { delivery: Delivery; onDone: (d: Delivery) => void }) {
  const accept = useAcceptDelivery();
  const [partial, setPartial] = useState(false);
  const [received, setReceived] = useState("");
  const [defect, setDefect] = useState("");
  const [source, setSource] = useState("");
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState<string | null>(null);

  const send = (data: AcceptInput) =>
    accept.mutate(
      { id: delivery.id, data },
      {
        onSuccess: (d) => {
          toast.success("Поставка принята");
          onDone(d);
        },
        onError: (e) => setError(getErrorMessage(e)),
      },
    );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const r = received.trim().replace(",", ".");
    const d = defect.trim().replace(",", ".") || "0";
    if (!QTY.test(r)) return setError("Укажите принятое количество, например 8 или 7.5");
    if (!QTY.test(d)) return setError("Брак — число, например 1 или 0.5");
    if (compareQty(addQty(r, d), delivery.quantity) > 0)
      return setError(
        `Принятое и брак вместе больше отгруженного (${formatQty(delivery.quantity)}).`,
      );
    const discrepancy = compareQty(r, delivery.quantity) < 0 || compareQty(d, "0") > 0;
    if (discrepancy && !source.trim())
      return setError("При недостаче или браке укажите источник приёмки: кто и как зафиксировал.");
    send({
      received: r,
      defect: d,
      ...(source.trim() && { accept_source: source.trim() }),
      ...(remarks.trim() && { remarks: remarks.trim() }),
    });
  };

  if (!partial)
    return (
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" disabled={accept.isPending} onClick={() => send({})}>
          {accept.isPending ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <CheckCheck size={16} />
          )}
          Принять полностью ({formatQty(delivery.quantity)})
        </Button>
        <Button onClick={() => setPartial(true)}>Недостача или брак…</Button>
        {error && (
          <div className="w-full">
            <Alert>{error}</Alert>
          </div>
        )}
      </div>
    );

  return (
    <form noValidate onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label={`Принято (отгружено ${formatQty(delivery.quantity)})`}>
        <Input
          inputMode="decimal"
          autoFocus
          value={received}
          onChange={(e) => setReceived(e.target.value)}
        />
      </Field>
      <Field label="Брак">
        <Input
          inputMode="decimal"
          placeholder="0"
          value={defect}
          onChange={(e) => setDefect(e.target.value)}
        />
      </Field>
      <div className="sm:col-span-2">
        <Field
          label="Источник приёмки"
          hint="Обязателен при недостаче или браке: акт, фото, кто принимал."
        >
          <Input value={source} onChange={(e) => setSource(e.target.value)} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Замечания">
          <Input value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </Field>
      </div>
      {error && (
        <div className="sm:col-span-2">
          <Alert>{error}</Alert>
        </div>
      )}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button onClick={() => setPartial(false)}>Назад</Button>
        <Button type="submit" variant="primary" disabled={accept.isPending}>
          {accept.isPending && <LoaderCircle size={16} className="animate-spin" />}
          Принять
        </Button>
      </div>
    </form>
  );
}

export function DeliveryDetails({ delivery: initial }: { delivery: Delivery }) {
  const [d, setD] = useState(initial);
  const canAccept = usePermission("supply.edit");
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <DeliveryState d={d} />
        <span className="text-sm text-muted">
          <RequestName id={d.request} />
        </span>
      </div>
      <InfoList
        items={[
          ["Отгружено", `${formatQty(d.quantity)}`],
          ["Дата отгрузки", d.shipped_at && <DateText value={d.shipped_at} />],
          ["Перевозчик", d.carrier],
          ["Машина", d.vehicle],
          ["Рейс", d.trip],
          ["Накладная", d.waybill],
          ["Откуда", d.from_addr],
          ["Куда", d.to_addr],
          ["Получатель", d.receiver],
          ["Принято", d.accepted_at && formatQty(d.received ?? "0")],
          [
            "Брак",
            d.accepted_at && d.defect && compareQty(d.defect, "0") > 0 && formatQty(d.defect),
          ],
          ["Принял", d.accepted_by && <UserName id={d.accepted_by} />],
          ["Дата приёмки", d.accepted_at && <DateText value={d.accepted_at} time />],
          ["Источник приёмки", d.accept_source],
          ["Замечания", d.remarks],
        ]}
      />
      {!d.accepted_at && canAccept && (
        <div className="border-t border-line pt-4">
          <h3 className="mb-2 font-head text-[15px] font-bold text-navy">Приёмка</h3>
          <AcceptForm delivery={d} onDone={setD} />
        </div>
      )}
    </div>
  );
}
