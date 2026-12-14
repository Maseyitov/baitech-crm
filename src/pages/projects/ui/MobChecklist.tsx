import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { usePermission } from "@/entities/session";
import { mobItemQueries, type MobItem } from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { cn } from "@/shared/lib/cn";
import { Alert, Button, Card, CardTitle, Input } from "@/shared/ui";
import { bkBtn, bkInput } from "../model/bk";
import { useProject } from "../model/context";
import { AddTop } from "./bk";

const fail = (e: unknown) => toast.error(getErrorMessage(e));

/**
 * «Выход на объект» один в один с бэкендом: «+ Добавить» справа, крупно «Не готово»,
 * чек-лист — кружок, пункт, основание исключения, «Исключить», «×»; внизу «Новый пункт».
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
      {canEdit && <AddTop target="mob-new" />}
      <Card className="flex items-baseline gap-2.5 px-3 py-3">
        <b className={cn("font-head text-[22px] leading-none", ready ? "text-green" : "text-bad")}>
          {isLoading ? "…" : ready ? "Готово" : "Не готово"}
        </b>
        <span className="text-[11.5px] text-muted">Готовность к выходу на объект</span>
      </Card>
      <Card className="px-3 py-3">
        <CardTitle>Чек-лист выхода на объект</CardTitle>
        <div className="space-y-1.5">
          {items.map((i) => (
            <Row key={i.id} item={i} canEdit={canEdit} />
          ))}
        </div>
        {canEdit && (
          <form
            id="mob-new"
            className="mt-1.5 flex scroll-mt-20 items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <Input
              className={bkInput}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Новый пункт"
              aria-label="Новый пункт"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className={bkBtn}
              disabled={!title.trim() || create.isPending}
            >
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
  const [basis, setBasis] = useState(i.exclude_basis);
  const patch = (data: Partial<MobItem>) =>
    update.mutate({ id: i.id, data: data as never }, { onError: fail });

  return (
    <div className="flex flex-wrap items-center gap-1">
      <button
        type="button"
        disabled={!canEdit || i.excluded || update.isPending}
        onClick={() => patch({ done: !i.done })}
        aria-label={i.done ? "Снять отметку" : "Отметить выполненным"}
        aria-pressed={i.done}
        className={cn(
          "grid size-[22px] flex-none place-items-center rounded-full border text-[11px] font-bold transition-colors",
          i.done
            ? "border-green bg-green text-white"
            : "border-line bg-surface2 text-ink hover:border-green",
        )}
      >
        {i.done ? <Check size={12} strokeWidth={3} /> : "O"}
      </button>
      <span
        className={cn("ml-1 text-[12.5px] font-semibold", i.excluded && "text-muted line-through")}
      >
        {i.title}
      </span>
      {canEdit &&
        (i.excluded ? (
          <>
            <span className="text-[12px] text-muted">({i.exclude_basis || "исключён"})</span>
            <Button
              size="sm"
              className={bkBtn}
              onClick={() => patch({ excluded: false, exclude_basis: "" })}
            >
              Вернуть
            </Button>
          </>
        ) : (
          <>
            <Input
              className={cn(bkInput, "w-24 bg-surface2 px-1.5")}
              value={basis}
              onChange={(e) => setBasis(e.target.value)}
              placeholder="Основание исключения"
              aria-label="Основание исключения"
            />
            <Button
              size="sm"
              className={bkBtn}
              onClick={() => patch({ excluded: true, exclude_basis: basis.trim() })}
            >
              Исключить
            </Button>
          </>
        ))}
      {canEdit && (
        <Button
          size="sm"
          className={cn(bkBtn, "w-[26px] px-0")}
          aria-label="Удалить пункт"
          title="Удалить пункт"
          onClick={() => {
            if (window.confirm(`Удалить пункт «${i.title}»?`))
              remove.mutate(i.id, { onError: fail });
          }}
        >
          ×
        </Button>
      )}
    </div>
  );
}
