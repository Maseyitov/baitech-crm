import { useState } from "react";
import { Ban, Check, LoaderCircle, RotateCcw, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { ProductName } from "@/entities/product";
import { ProjectLink } from "@/entities/project";
import { usePermission } from "@/entities/session";
import {
  deliveryQueries,
  fundingKinds,
  purchaseQueries,
  useRequestToggle,
  type SupplyRequest,
} from "@/entities/supply";
import { getErrorMessage } from "@/shared/api";
import { formatQty } from "@/shared/lib/qty";
import { Button, DateText, InfoList, Money, Segments } from "@/shared/ui";
import { DictionaryTab } from "@/widgets/dictionary";
import { deliveryConfig, purchaseConfig } from "../nested";
import { RequestState } from "./cells";

/** Согласование и отмена — переключатели на сервере; ответ — заявка после действия. */
function RequestActions({
  r,
  onChanged,
}: {
  r: SupplyRequest;
  onChanged: (r: SupplyRequest) => void;
}) {
  const can = usePermission("supply.edit");
  const toggle = useRequestToggle();
  const [busy, setBusy] = useState<"approve" | "cancel" | null>(null);
  if (!can) return null;
  const run = (action: "approve" | "cancel", done: string) => {
    setBusy(action);
    toggle.mutate(
      { id: r.id, action },
      {
        onSuccess: (next) => {
          toast.success(done);
          onChanged(next);
        },
        onError: (e) => toast.error(getErrorMessage(e)),
        onSettled: () => setBusy(null),
      },
    );
  };
  const spin = (a: "approve" | "cancel") =>
    busy === a ? <LoaderCircle size={15} className="animate-spin" /> : null;
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {!r.cancelled &&
        (r.approved ? (
          <Button size="sm" disabled={!!busy} onClick={() => run("approve", "Согласование снято")}>
            {spin("approve") ?? <Undo2 size={15} />} Снять согласование
          </Button>
        ) : (
          <Button
            size="sm"
            variant="primary"
            disabled={!!busy}
            onClick={() => run("approve", "Заявка согласована")}
          >
            {spin("approve") ?? <Check size={15} />} Согласовать
          </Button>
        ))}
      {r.cancelled ? (
        <Button size="sm" disabled={!!busy} onClick={() => run("cancel", "Заявка возвращена")}>
          {spin("cancel") ?? <RotateCcw size={15} />} Вернуть заявку
        </Button>
      ) : (
        <Button
          size="sm"
          variant="ghost"
          className="text-bad"
          disabled={!!busy}
          onClick={() => run("cancel", "Заявка отменена")}
        >
          {spin("cancel") ?? <Ban size={15} />} Отменить
        </Button>
      )}
    </div>
  );
}

export function RequestDetails({ request: initial }: { request: SupplyRequest }) {
  const [r, setR] = useState(initial);
  const [tab, setTab] = useState<"info" | "purchases" | "deliveries">("info");
  return (
    <div>
      <RequestActions r={r} onChanged={setR} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <RequestState r={r} />
        {r.approved_by && (
          <span className="text-[13px] text-muted">
            согласовал <UserName id={r.approved_by} />
          </span>
        )}
      </div>
      <Segments
        items={[
          ["info", "Сведения"],
          ["purchases", "Закупки"],
          ["deliveries", "Поставки"],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "info" && (
        <InfoList
          items={[
            ["Объект", <ProjectLink id={r.project} />],
            ["Товар из каталога", r.product && <ProductName id={r.product} />],
            ["Модель", r.model_name],
            ["Количество", formatQty(r.quantity, r.unit)],
            ["Согласованное количество", r.approved_qty && formatQty(r.approved_qty, r.unit)],
            ["Нужно к", r.planned_date && <DateText value={r.planned_date} />],
            ["Система", r.system],
            ["Зона", r.area],
            ["Поставщик", r.supplier],
            ["Цена за ед.", r.price && <Money value={r.price} currency={r.currency} />],
            ["Финансирование", r.funding && labelOf(fundingKinds, r.funding)],
            ["Ответственный", r.responsible && <UserName id={r.responsible} />],
            ["Заменена модель", r.replaced_model],
            ["Основание замены", r.replace_basis],
            ["Комментарий", r.comment],
            ["Создал", r.created_by && <UserName id={r.created_by} />],
            ["Создана", <DateText value={r.created_at} time />],
          ]}
        />
      )}
      {tab === "purchases" && (
        <DictionaryTab
          config={purchaseConfig}
          queries={purchaseQueries}
          fixed={{ request: r.id }}
        />
      )}
      {tab === "deliveries" && (
        <DictionaryTab
          config={deliveryConfig}
          queries={deliveryQueries}
          fixed={{ request: r.id }}
        />
      )}
    </div>
  );
}
