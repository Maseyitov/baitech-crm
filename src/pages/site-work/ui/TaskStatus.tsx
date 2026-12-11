import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { useMe, usePermission } from "@/entities/session";
import { taskStatuses, useTaskStatus, type Task } from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { Alert, Button, Field, Input, Select } from "@/shared/ui";

/**
 * Смена статуса задачи: свою двигает исполнитель, чужую — только plan.edit.
 * «Подтверждена» — только plan.edit и с указанием, чем подтверждён результат.
 */
export function TaskStatus({ task, onChanged }: { task: Task; onChanged: (t: Task) => void }) {
  const { data: me } = useMe();
  const canPlan = usePermission("plan.edit");
  const change = useTaskStatus();
  const [status, setStatus] = useState("");
  const [source, setSource] = useState(task.result_source);
  const [error, setError] = useState<string | null>(null);
  const mine = !!me && task.assignee === me.id;
  if (!mine && !canPlan) return null;

  const options = taskStatuses.filter(
    (s) => s.code !== task.status && (s.code !== "confirmed" || canPlan),
  );
  const confirm = status === "confirmed";

  const send = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!status) return setError("Выберите новый статус.");
    if (confirm && !source.trim())
      return setError("Укажите, чем подтверждён результат: акт, фото, подпись заказчика.");
    change.mutate(
      { id: task.id, status, ...(confirm && { result_source: source.trim() }) },
      {
        onSuccess: (r) => {
          toast.success("Статус изменён");
          onChanged({ ...task, ...r });
          setStatus("");
        },
        onError: (e) => setError(getErrorMessage(e)),
      },
    );
  };

  return (
    <form
      noValidate
      onSubmit={send}
      className="mb-4 rounded-ctl border border-line bg-surface2/60 p-3"
    >
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-60 flex-1">
          <Field label="Перевести в статус">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Выберите…</option>
              {options.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        {confirm && (
          <div className="min-w-60 flex-1">
            <Field label="Чем подтверждён результат">
              <Input
                placeholder="Акт №12"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
            </Field>
          </div>
        )}
        <Button type="submit" variant="primary" disabled={change.isPending}>
          {change.isPending && <LoaderCircle size={16} className="animate-spin" />}
          Сменить
        </Button>
      </div>
      {error && (
        <div className="mt-2">
          <Alert>{error}</Alert>
        </div>
      )}
    </form>
  );
}
