import { useState, type FormEvent } from "react";
import { CheckCheck, LoaderCircle, Send, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { useCheckPlanItem, useSubmitPlanItem, type PlanItem } from "@/entities/plan";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { compareQty, formatQty } from "@/shared/lib/qty";
import { Alert, Button, Field, Input, Modal, UploadButton } from "@/shared/ui";

const QTY = /^\d{1,13}([.,]\d{1,3})?$/;
const MAX_PHOTOS = 5;
const textareaClass =
  "w-full resize-y rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none focus:border-green focus:ring-3 focus:ring-green/15";

const hasVolume = (i: PlanItem) => !!i.volume && compareQty(i.volume, "0") > 0;

/** Исполнитель: «Отметить выполненной». С договорным объёмом — сколько сделано всего. */
function SubmitDialog({
  item,
  open,
  onClose,
  onDone,
}: {
  item: PlanItem;
  open: boolean;
  onClose: () => void;
  onDone: (i: PlanItem) => void;
}) {
  const submit = useSubmitPlanItem();
  const [qty, setQty] = useState(
    item.claimed && compareQty(item.claimed, "0") > 0 ? item.claimed : "",
  );
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  const send = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const q = qty.trim().replace(",", ".");
    if (hasVolume(item)) {
      if (!QTY.test(q)) return setError("Укажите, сколько выполнено всего, например 320");
      if (compareQty(q, item.volume!) > 0)
        return setError(`Больше договорного объёма (${formatQty(item.volume, item.unit)}).`);
    }
    submit.mutate(
      {
        id: item.id,
        data: {
          ...(hasVolume(item) && { qty: q }),
          ...(comment.trim() && { comment: comment.trim() }),
        },
      },
      {
        onSuccess: (i) => {
          toast.success("Работа отправлена на проверку");
          onDone(i);
          onClose();
        },
        onError: (e) => setError(getErrorMessage(e)),
      },
    );
  };

  return (
    <Modal open={open} onOpenChange={(o) => !o && onClose()} title="Отметить выполненной">
      <form noValidate onSubmit={send} className="space-y-4">
        {hasVolume(item) && (
          <Field
            label={`Выполнено всего, ${item.unit || "ед."}`}
            hint={`Нарастающим итогом из ${formatQty(item.volume, item.unit)}. Уже принято ${formatQty(item.checked)}.`}
          >
            <Input
              inputMode="decimal"
              autoFocus
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </Field>
        )}
        <Field label="Комментарий">
          <textarea
            rows={3}
            className={textareaClass}
            placeholder="Кабель проложен, жду проверки"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </Field>
        {error && <Alert>{error}</Alert>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Отмена</Button>
          <Button type="submit" variant="primary" disabled={submit.isPending}>
            {submit.isPending ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
            На проверку
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/** Проверяющий: принять (всё или часть) или вернуть с комментарием или фото. */
function CheckDialog({
  item,
  result,
  onClose,
  onDone,
}: {
  item: PlanItem;
  result: "passed" | "failed" | null;
  onClose: () => void;
  onDone: (i: PlanItem) => void;
}) {
  const check = useCheckPlanItem();
  const [qty, setQty] = useState("");
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const passed = result === "passed";

  const close = () => {
    setQty("");
    setComment("");
    setPhotos([]);
    setError(null);
    onClose();
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!result) return;
    setError(null);
    const q = qty.trim().replace(",", ".");
    if (passed && q) {
      if (!QTY.test(q)) return setError("Объём — число, например 300");
      if (hasVolume(item) && compareQty(q, item.volume!) > 0)
        return setError(`Больше договорного объёма (${formatQty(item.volume, item.unit)}).`);
    }
    if (!passed && !comment.trim() && photos.length === 0)
      return setError(
        "Напишите, что исправить, или приложите фото — исполнитель должен понять, в чём дело.",
      );
    check.mutate(
      {
        id: item.id,
        data: { result, ...(passed && q && { qty: q }), comment: comment.trim(), photos },
      },
      {
        onSuccess: (i) => {
          toast.success(passed ? "Работа принята" : "Работа возвращена на исправление");
          onDone(i);
          close();
        },
        onError: (e) => setError(getErrorMessage(e)),
      },
    );
  };

  return (
    <Modal
      open={result !== null}
      onOpenChange={(o) => !o && close()}
      title={passed ? "Принять работу" : "Вернуть на исправление"}
    >
      <form noValidate onSubmit={send} className="space-y-4">
        {passed && hasVolume(item) && (
          <Field
            label={`Принято всего, ${item.unit || "ед."}`}
            hint={`Нарастающим итогом. Пусто — принять всё заявленное (${formatQty(item.claimed)}).`}
          >
            <Input
              inputMode="decimal"
              autoFocus
              placeholder={formatQty(item.claimed)}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </Field>
        )}
        <Field label={passed ? "Комментарий" : "Что исправить"}>
          <textarea
            rows={3}
            className={textareaClass}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </Field>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-sm font-medium">
              Фото ({photos.length}/{MAX_PHOTOS})
            </span>
            <UploadButton
              accept="image/jpeg,image/png,image/webp"
              disabled={photos.length >= MAX_PHOTOS}
              onFile={(f) => setPhotos((p) => [...p, f].slice(0, MAX_PHOTOS))}
            >
              Добавить фото
            </UploadButton>
          </div>
          {photos.length > 0 && (
            <ul className="space-y-1 text-sm">
              {photos.map((p, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between gap-2 rounded-ctl bg-surface2 px-2.5 py-1.5"
                >
                  <span className="truncate">{p.name}</span>
                  <button
                    type="button"
                    className="cursor-pointer text-muted hover:text-bad"
                    aria-label={`Убрать ${p.name}`}
                    onClick={() => setPhotos((all) => all.filter((_, j) => j !== i))}
                  >
                    <X size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {error && <Alert>{error}</Alert>}
        <div className="flex justify-end gap-2">
          <Button onClick={close}>Отмена</Button>
          <Button
            type="submit"
            variant={passed ? "primary" : "dangerSolid"}
            disabled={check.isPending}
          >
            {check.isPending && <LoaderCircle size={16} className="animate-spin" />}
            {passed ? "Принять" : "Вернуть"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Кнопки по статусу: сдать может исполнитель (can_submit с сервера),
 * проверить работу на проверке — только с правом trials.check.
 */
export function PlanActions({
  item,
  onChanged,
}: {
  item: PlanItem;
  onChanged: (i: PlanItem) => void;
}) {
  const canCheck = usePermission("trials.check");
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState<"passed" | "failed" | null>(null);
  const canSubmit = item.can_submit && (item.status === "todo" || item.status === "rework");
  const reviewable = canCheck && item.status === "review";
  if (!canSubmit && !reviewable) return null;
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {canSubmit && (
        <Button size="sm" variant="primary" onClick={() => setSubmitting(true)}>
          <Send size={15} />{" "}
          {item.status === "rework" ? "Исправлено, на проверку" : "Отметить выполненной"}
        </Button>
      )}
      {reviewable && (
        <>
          <Button size="sm" variant="primary" onClick={() => setChecking("passed")}>
            <CheckCheck size={15} /> Принять
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-bad"
            onClick={() => setChecking("failed")}
          >
            <Undo2 size={15} /> Вернуть на исправление
          </Button>
        </>
      )}
      <SubmitDialog
        item={item}
        open={submitting}
        onClose={() => setSubmitting(false)}
        onDone={onChanged}
      />
      <CheckDialog
        item={item}
        result={checking}
        onClose={() => setChecking(null)}
        onDone={onChanged}
      />
    </div>
  );
}
