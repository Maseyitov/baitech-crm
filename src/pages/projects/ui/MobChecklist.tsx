import { useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { usePermission } from "@/entities/session";
import { mobItemQueries, type MobItem } from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { cn } from "@/shared/lib/cn";
import { Alert, Button, Card, CardTitle, Input } from "@/shared/ui";
import { useProject } from "../model/context";

const fail = (e: unknown) => toast.error(getErrorMessage(e));

/**
 * «Выход на объект» как на бэкенде: крупно «Готово / Не готово», ниже чек-лист —
 * кружок отмечает пункт, пункт можно исключить с основанием, новый пункт — в строке снизу.
 */
export function MobChecklist() {
  const p = useProject();
  const canEdit = usePermission("plan.edit");
  const { data, error, isLoading } = mobItemQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const create = mobItemQueries.useCreate();
  const [title, setTitle] = useState("");

  if (error) return <Alert>{getErrorMessage(error)}</Alert>;
  const items = (data?.results ?? []).slice().sort((a, b) => a.id - b.id);
  const active = items.filter((i) => !i.excluded);
  const ready = active.length > 0 && active.every((i) => i.done);

  const add = () => {
    const t = title.trim();
    if (!t) return;
    create.mutate({ title: t, project: p.id } as never, {
      onSuccess: () => setTitle(""),
      onError: fail,
    });
  };

  return (
    <>
      <Card className="flex items-baseline gap-3">
        <b className={cn("font-head text-2xl", ready ? "text-green" : "text-bad")}>
          {isLoading ? "…" : ready ? "Готово" : "Не готово"}
        </b>
        <span className="text-[12.5px] text-muted">
          Готовность к выходу на объект
          {active.length > 0 &&
            ` · выполнено ${active.filter((i) => i.done).length} из ${active.length}`}
        </span>
      </Card>
      <Card>
        <CardTitle>Чек-лист выхода на объект</CardTitle>
        {!isLoading && !items.length && (
          <p className="mb-2 text-sm text-muted">Пунктов пока нет — добавьте первый ниже.</p>
        )}
        <div className="space-y-1.5">
          {items.map((i) => (
            <Row key={i.id} item={i} canEdit={canEdit} />
          ))}
        </div>
        {canEdit && (
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Новый пункт"
              aria-label="Новый пункт"
            />
            <Button type="submit" variant="primary" disabled={!title.trim() || create.isPending}>
              Добавить
            </Button>
          </form>
        )}
      </Card>
    </>
  );
}

function Row({ item: i, canEdit }: { item: MobItem; canEdit: boolean }) {
  const update = mobItemQueries.useUpdate();
  const remove = mobItemQueries.useRemove();
  const [basis, setBasis] = useState("");
  const patch = (data: Partial<MobItem>) =>
    update.mutate({ id: i.id, data: data as never }, { onError: fail });

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-ctl px-1 py-1 hover:bg-row-hover">
      <button
        type="button"
        disabled={!canEdit || i.excluded || update.isPending}
        onClick={() => patch({ done: !i.done })}
        aria-label={i.done ? "Снять отметку" : "Отметить выполненным"}
        aria-pressed={i.done}
        className={cn(
          "grid size-7 flex-none place-items-center rounded-full border-2 transition-colors",
          i.done ? "border-green bg-green text-white" : "border-field text-transparent",
          canEdit && !i.excluded && "hover:border-green",
        )}
      >
        <Check size={14} strokeWidth={3} />
      </button>
      <span
        className={cn(
          "text-sm font-medium",
          i.excluded && "text-muted line-through",
          i.done && "text-ok",
        )}
      >
        {i.title}
      </span>
      {i.excluded ? (
        <>
          <span className="text-[12.5px] text-muted">
            исключён: {i.exclude_basis || "без основания"}
          </span>
          {canEdit && (
            <Button size="sm" onClick={() => patch({ excluded: false, exclude_basis: "" })}>
              Вернуть
            </Button>
          )}
        </>
      ) : (
        canEdit &&
        !i.done && (
          <>
            <Input
              className="h-8 w-56 text-[13px]"
              value={basis}
              onChange={(e) => setBasis(e.target.value)}
              placeholder="Основание исключения"
              aria-label="Основание исключения"
            />
            <Button
              size="sm"
              disabled={!basis.trim()}
              onClick={() => patch({ excluded: true, exclude_basis: basis.trim() })}
            >
              Исключить
            </Button>
          </>
        )
      )}
      {canEdit && (
        <Button
          size="sm"
          variant="ghost"
          aria-label="Удалить пункт"
          title="Удалить пункт"
          onClick={() => remove.mutate(i.id, { onError: fail })}
        >
          <X size={14} />
        </Button>
      )}
    </div>
  );
}
