import { useState } from "react";
import { CopyPlus, LoaderCircle, Star } from "lucide-react";
import { toast } from "sonner";
import {
  offerActionLabels,
  offerActions,
  useOfferAction,
  type Offer,
  type OfferAction,
} from "@/entities/sales";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { Button, ConfirmDialog } from "@/shared/ui";

const variant: Partial<Record<OfferAction, "primary" | "danger" | "secondary">> = {
  approve: "primary",
  accept: "primary",
  send: "primary",
  reject: "danger",
};

/** Кнопки смены статуса КП. Недопустимый переход сервер вернёт с объяснением. */
export function OfferActions({
  offer,
  onChanged,
}: {
  offer: Offer;
  onChanged: (o: Offer) => void;
}) {
  const canEdit = usePermission("sales.edit");
  const action = useOfferAction();
  const [pending, setPending] = useState<OfferAction | null>(null);
  const [confirmVersion, setConfirmVersion] = useState(false);
  if (!canEdit) return null;

  const run = (a: OfferAction) => {
    setPending(a);
    action.mutate(
      { id: offer.id, action: a, ...(a === "plan" && { in_plan: !offer.in_plan }) },
      {
        onSuccess: (o) => {
          toast.success(
            a === "version"
              ? `Создана версия ${o.version}`
              : a === "plan"
                ? o.in_plan
                  ? "КП добавлено в план продаж"
                  : "КП убрано из плана продаж"
                : "Статус изменён",
          );
          onChanged(o);
        },
        onError: (e) => toast.error(getErrorMessage(e)),
        onSettled: () => setPending(null),
      },
    );
  };

  const spinner = (a: OfferAction) =>
    pending === a && <LoaderCircle size={15} className="animate-spin" />;
  const archived = offer.status === "archived";

  return (
    <div className="mb-4 flex flex-wrap gap-2 border-b border-line pb-4">
      {(offerActions[offer.status] ?? []).map((a) => (
        <Button
          key={a}
          size="sm"
          variant={variant[a] ?? "secondary"}
          disabled={!!pending}
          onClick={() => run(a)}
        >
          {spinner(a)}
          {offerActionLabels[a]}
        </Button>
      ))}
      <div className="flex-1" />
      {!archived && (
        <Button
          size="sm"
          disabled={!!pending}
          onClick={() => run("plan")}
          aria-pressed={offer.in_plan}
        >
          {spinner("plan") || (
            <Star size={15} className={offer.in_plan ? "fill-warn text-warn" : undefined} />
          )}
          {offer.in_plan ? "Убрать из плана" : "В план продаж"}
        </Button>
      )}
      {!archived && (
        <Button size="sm" disabled={!!pending} onClick={() => setConfirmVersion(true)}>
          {spinner("version") || <CopyPlus size={15} />}
          Новая версия
        </Button>
      )}
      <ConfirmDialog
        open={confirmVersion}
        onOpenChange={setConfirmVersion}
        title="Создать новую версию КП?"
        confirmLabel="Создать"
        onConfirm={() => {
          setConfirmVersion(false);
          run("version");
        }}
      >
        Текущая версия будет помечена как «Заменено новой версией».
      </ConfirmDialog>
    </div>
  );
}
