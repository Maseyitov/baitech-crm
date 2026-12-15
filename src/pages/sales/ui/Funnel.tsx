import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  DndContext,
  DragOverlay,
  defaultDropAnimationSideEffects,
  type DropAnimation,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { UserName } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import {
  leadQueries,
  leadSources,
  leadStatuses,
  useClientOptions,
  type Lead,
} from "@/entities/sales";
import { usePermission } from "@/entities/session";
import { getErrorMessage, type Paginated } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import {
  Alert,
  Badge,
  Button,
  DateText,
  Field,
  Input,
  Modal,
  SearchInput,
  Toolbar,
} from "@/shared/ui";
import {
  changedFields,
  DictionaryForm,
  emptyValues,
  normalize,
  toFormValues,
} from "@/widgets/dictionary";
import { useDebounced } from "@/shared/lib/useDebounced";
import { leadDefaults, leadFields } from "../configs";

const LIMIT = 500;

/** Карточка «приземляется» в колонку плавно, а не исчезает рывком. */
const drop: DropAnimation = {
  duration: 220,
  easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
  sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: "0.35" } } }),
};

const accent: Record<string, string> = {
  new: "border-t-info",
  work: "border-t-warn",
  offer: "border-t-navy",
  won: "border-t-ok",
  lost: "border-t-bad",
};

function LeadCard({
  lead,
  clientName,
  overlay,
}: {
  lead: Lead;
  clientName?: string;
  overlay?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-line bg-surface p-3 text-left shadow-sm",
        overlay ? "kb-lift border-green/60" : "kb-card",
      )}
    >
      <div className="font-medium text-navy">{lead.title}</div>
      {clientName && <div className="mt-0.5 text-[13px] text-muted">{clientName}</div>}
      <div className="mt-2 flex items-center justify-between gap-2">
        <Badge tone="info">{labelOf(leadSources, lead.source)}</Badge>
        <span className="text-[12.5px] text-muted">
          <DateText value={lead.lead_date} />
        </span>
      </div>
      {lead.manager && (
        <div className="mt-1.5 text-[12.5px] text-muted">
          Менеджер: <UserName id={lead.manager} />
        </div>
      )}
      {lead.status === "lost" && lead.lost_reason && (
        <div className="mt-1.5 text-[12.5px] text-bad">{lead.lost_reason}</div>
      )}
    </div>
  );
}

function Draggable({
  lead,
  disabled,
  onOpen,
  justDropped,
  children,
}: {
  lead: Lead;
  disabled: boolean;
  onOpen: () => void;
  /** Только что отпустили карточку — клик от этого отпускания не открывает форму. */
  justDropped: () => boolean;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: lead.id, disabled });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => !justDropped() && onOpen()}
      onKeyDown={(e) => {
        listeners?.onKeyDown?.(e);
        if (e.key === "Enter") onOpen();
      }}
      aria-label={`${lead.title}. ${disabled ? "" : "Пробел — взять и перенести стрелками"}`}
      className={cn(
        "rounded-card outline-none focus-visible:ring-3 focus-visible:ring-green/30",
        disabled ? "cursor-pointer" : "cursor-grab touch-none",
        // Место, откуда взяли карточку: пунктир, а не полупрозрачная копия.
        isDragging &&
          "rounded-card outline-2 outline-offset-0 outline-line outline-dashed [&>*]:!animate-none [&>*]:opacity-0",
      )}
    >
      {children}
    </div>
  );
}

function Column({
  code,
  label,
  count,
  children,
}: {
  code: string;
  label: string;
  count: number;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: code });
  return (
    <section
      ref={setNodeRef}
      aria-label={label}
      className={cn(
        "flex min-w-52 flex-1 flex-col rounded-card border border-t-4 border-line bg-surface2/70 transition-[background-color,box-shadow] duration-200",
        accent[code],
        isOver && "bg-accent-soft shadow-[inset_0_0_0_2px_var(--color-green)]",
      )}
    >
      <header className="px-3 pt-3 pb-2">
        <h3 className="font-head text-sm font-bold text-navy">{label}</h3>
        <div key={count} className="tab-in text-[12.5px] text-muted">
          {count}
        </div>
      </header>
      <div className="flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
        {children}
      </div>
    </section>
  );
}

export function Funnel() {
  const canEdit = usePermission("sales.edit");
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const q = useDebounced(search.trim(), 300);
  const params = { page_size: LIMIT, ordering: "-lead_date", ...(q && { search: q }) };
  const { data, isError, error, isLoading } = leadQueries.useList(params);
  const update = leadQueries.useUpdate();
  const create = leadQueries.useCreate();
  const clients = useClientOptions();
  const clientName = (id: number | null) =>
    id ? clients?.find((c) => c.code === String(id))?.label : undefined;

  const [dragging, setDragging] = useState<Lead | null>(null);
  const droppedAt = useRef(0);
  const justDropped = () => Date.now() - droppedAt.current < 250;
  const [losing, setLosing] = useState<Lead | null>(null);
  const [reason, setReason] = useState("");
  const [editing, setEditing] = useState<Lead | "new" | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const leads = data?.results ?? [];

  const move = (lead: Lead, status: string, lost_reason?: string) => {
    const key = leadQueries.keys.list(params);
    const prev = qc.getQueryData<Paginated<Lead>>(key);
    // Сразу переносим карточку, при ошибке вернём как было.
    if (prev)
      qc.setQueryData(key, {
        ...prev,
        results: prev.results.map((l) =>
          l.id === lead.id
            ? { ...l, status, ...(lost_reason !== undefined && { lost_reason }) }
            : l,
        ),
      });
    update.mutate(
      { id: lead.id, data: { status, ...(lost_reason !== undefined && { lost_reason }) } },
      {
        onSuccess: () => toast.success(`«${lead.title}» → ${labelOf(leadStatuses, status)}`),
        onError: (e) => {
          if (prev) qc.setQueryData(key, prev);
          toast.error(getErrorMessage(e));
        },
      },
    );
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragging(null);
    droppedAt.current = Date.now();
    const lead = leads.find((l) => l.id === active.id);
    const status = over?.id as string | undefined;
    if (!lead || !status || status === lead.status) return;
    if (status === "lost") {
      setReason(lead.lost_reason ?? "");
      setLosing(lead);
    } else move(lead, status);
  };

  const formInitial = (item: Lead | "new") =>
    item === "new"
      ? { ...emptyValues(leadFields), ...leadDefaults() }
      : toFormValues(leadFields, item as unknown as Record<string, unknown>);

  return (
    <div>
      <Toolbar
        actions={
          canEdit && (
            <Button variant="primary" onClick={() => setEditing("new")}>
              <Plus size={18} /> Обращение
            </Button>
          )
        }
      >
        <SearchInput value={search} onChange={setSearch} placeholder="Название или комментарий" />
        {canEdit && (
          <span className="text-[12.5px] text-muted">Перетащите карточку, чтобы сменить этап</span>
        )}
      </Toolbar>

      {isError ? (
        <Alert>{getErrorMessage(error)}</Alert>
      ) : (
        <>
          {data && data.count > LIMIT && (
            <Alert tone="warn">
              Показаны последние {LIMIT} из {data.count} обращений. Уточните поиск.
            </Alert>
          )}
          <DndContext
            sensors={sensors}
            onDragStart={({ active }) => setDragging(leads.find((l) => l.id === active.id) ?? null)}
            onDragCancel={() => {
              setDragging(null);
              droppedAt.current = Date.now();
            }}
            onDragEnd={onDragEnd}
          >
            <div
              className={cn(
                "flex [scrollbar-width:thin] gap-3 overflow-x-auto pb-3",
                isLoading && "opacity-60",
              )}
            >
              {leadStatuses.map((s) => {
                const items = leads.filter((l) => l.status === s.code);
                return (
                  <Column key={s.code} code={s.code} label={s.label} count={items.length}>
                    {items.map((l) => (
                      <Draggable
                        key={l.id}
                        lead={l}
                        disabled={!canEdit}
                        onOpen={() => setEditing(l)}
                        justDropped={justDropped}
                      >
                        <LeadCard lead={l} clientName={clientName(l.client)} />
                      </Draggable>
                    ))}
                  </Column>
                );
              })}
            </div>
            {/* В портале: анимация появления страницы сдвигает position:fixed, и карточка
                уезжала от курсора. */}
            {createPortal(
              <DragOverlay dropAnimation={drop}>
                {dragging && (
                  <LeadCard lead={dragging} clientName={clientName(dragging.client)} overlay />
                )}
              </DragOverlay>,
              document.body,
            )}
          </DndContext>
        </>
      )}

      <Modal
        open={losing !== null}
        onOpenChange={(o) => !o && setLosing(null)}
        title="Обращение потеряно"
        size="sm"
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (losing) move(losing, "lost", reason.trim());
            setLosing(null);
          }}
        >
          <Field label="Причина потери" hint="Поможет понять, почему уходят клиенты.">
            <Input
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Выбрали другого подрядчика"
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setLosing(null)}>Отмена</Button>
            <Button type="submit" variant="danger">
              Перенести в «Потеряно»
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={editing === "new" ? "Новое обращение" : "Обращение"}
        size="lg"
      >
        {editing !== null && (
          <fieldset disabled={!canEdit} className="contents">
            <DictionaryForm
              fields={leadFields}
              initial={formInitial(editing)}
              wide
              submitLabel={editing === "new" ? "Добавить" : "Сохранить"}
              pending={create.isPending || update.isPending}
              onCancel={() => setEditing(null)}
              onSubmit={(values, setServerErrors) => {
                const done = () => {
                  toast.success(editing === "new" ? "Обращение добавлено" : "Изменения сохранены");
                  setEditing(null);
                };
                const fail = (e: unknown) => {
                  const m = setServerErrors(e);
                  if (m) toast.error(m);
                };
                if (editing === "new")
                  return create.mutate(normalize(leadFields, values) as never, {
                    onSuccess: done,
                    onError: fail,
                  });
                const changed = changedFields(leadFields, values, formInitial(editing));
                if (Object.keys(changed).length === 0) return setEditing(null);
                update.mutate(
                  { id: editing.id, data: changed as never },
                  { onSuccess: done, onError: fail },
                );
              }}
            />
          </fieldset>
        )}
      </Modal>
    </div>
  );
}
