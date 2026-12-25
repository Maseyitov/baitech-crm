import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Ban, Check, Circle, CircleDot, Ellipsis, MessageSquare, Share2 } from "lucide-react";
import { usePermission } from "@/entities/session";
import {
  currentStage,
  DONE,
  projectStateQueries,
  stageQueries,
  stageStatuses,
  TRACK,
  type ProjectStage,
} from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { dxCard } from "@/shared/lib/motion";
import { Button, Modal } from "@/shared/ui";
import { RecordCreateButton, RecordEditButton } from "@/widgets/dictionary";
import { stateConfig } from "@/widgets/site-work";

type Kind = "done" | "work" | "todo" | "skip";

const kindOf = (status: string | undefined): Kind =>
  status === "done"
    ? "done"
    : status === "work"
      ? "work"
      : status === "excluded" || status === "other"
        ? "skip"
        : "todo";

const ICON = { todo: Circle, work: CircleDot, done: Check, excluded: Ban, other: Share2 } as const;

const SEG: Record<Kind, string> = {
  done: "bg-green",
  work: "bg-[#ffb020] shadow-[0_0_0_3px_rgb(255_176_32/0.25)]",
  todo: "bg-line",
  skip: "bg-[repeating-linear-gradient(45deg,var(--color-info)_0_4px,transparent_4px_7px)] opacity-70",
};

const DOT: Record<Kind, string> = {
  done: "border-green bg-green text-white",
  work: "border-[#ffb020] bg-[#ffb020] text-[#1b1300]",
  todo: "border-line text-muted",
  skip: "border-dashed border-info text-info-ink",
};

const CHIP: Record<string, string> = {
  done: "bg-ok-soft text-ok",
  work: "bg-warn-soft text-warn-ink",
  excluded: "bg-surface2 text-muted",
  other: "bg-info-soft text-info-ink",
};

/** Короткие подписи статусов для строки списка (полные — в меню). */
const SHORT: Record<string, string> = { excluded: "Исключён", other: "Другая организация" };

/** Меню статуса этапа: открывается по нажатию на строку, закрывается кликом мимо и Esc. */
function StatusMenu({
  value,
  onPick,
  onNote,
  onClose,
}: {
  value: string;
  onPick: (status: string) => void;
  onNote: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    ref.current
      ?.querySelector<HTMLButtonElement>("button[aria-checked='true']")
      ?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [onClose]);
  const item =
    "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] hover:bg-surface2 focus-visible:bg-surface2 focus-visible:outline-none";
  return (
    <div
      ref={ref}
      role="menu"
      className="menu-in absolute top-full right-0 z-30 mt-1 w-[240px] [transform-origin:top_right] rounded-xl border border-line bg-surface p-1.5 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.45)]"
    >
      <p className="px-2.5 pt-1 pb-1.5 text-[11px] font-bold tracking-[0.05em] text-muted uppercase">
        Изменить статус
      </p>
      {stageStatuses.map((o) => {
        const Icon = ICON[o.code as keyof typeof ICON] ?? Circle;
        return (
          <button
            key={o.code}
            type="button"
            role="menuitemradio"
            aria-checked={value === o.code}
            onClick={() => onPick(o.code)}
            className={cn(item, value === o.code && "bg-surface2 font-bold")}
          >
            <Icon size={15} className="flex-none text-muted" />
            {o.label}
          </button>
        );
      })}
      <div className="my-1 border-t border-line" />
      <button type="button" role="menuitem" onClick={onNote} className={item}>
        <MessageSquare size={15} className="flex-none text-muted" />
        Заметка
      </button>
    </div>
  );
}

/** «Текущее состояние работ»: ход по 12 этапам, текущий этап крупно и список с быстрой сменой статуса. */
export function StateBlock({ project }: { project: number }) {
  const canEdit = usePermission("projects.edit");
  const { data: stages, isLoading } = stageQueries.useList({ ...LOOKUP_PAGE, project });
  const { data: states } = projectStateQueries.useList({
    project,
    ordering: "-updated_at",
    page_size: 1,
  });
  const create = stageQueries.useCreate();
  const update = stageQueries.useUpdate();
  const [menu, setMenu] = useState<string | null>(null);
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [busy, setBusy] = useState(false);

  const s = states?.results[0];
  const list = stages?.results ?? [];
  const byKey = new Map(list.map((x) => [x.key, x]));
  const statusOf = (key: string) => byKey.get(key)?.status ?? "todo";
  const counted = TRACK.filter((k) => kindOf(statusOf(k.key)) !== "skip");
  const doneCount = counted.filter((k) => statusOf(k.key) === "done").length;
  const pct = counted.length ? Math.round((doneCount / counted.length) * 100) : 0;
  const allDone = counted.length > 0 && doneCount === counted.length;
  const nowIdx = currentStage(list);
  const now = TRACK[nowIdx]!;
  const nowRec = byKey.get(now.key);
  const nextIdx = TRACK.findIndex((k, i) => i > nowIdx && !DONE.has(statusOf(k.key)));
  const next = nextIdx >= 0 ? TRACK[nextIdx] : undefined;

  /** Записать этап: есть запись — обновляем, нет — создаём. */
  const save = (key: string, data: Partial<Pick<ProjectStage, "status" | "note">>) => {
    const rec = byKey.get(key);
    return rec
      ? update.mutateAsync({ id: rec.id, data } as never)
      : create.mutateAsync({ project, key, status: "todo", note: "", ...data } as never);
  };

  const run = async (job: () => Promise<unknown>, ok?: string, undo?: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await job();
      if (ok)
        toast.success(
          ok,
          undo ? { action: { label: "Отменить", onClick: () => void run(undo) } } : {},
        );
    } catch (e) {
      toast.error(getErrorMessage(e, "Не удалось сохранить этап"));
    } finally {
      setBusy(false);
    }
  };

  const finishNow = () => {
    const prevNow = statusOf(now.key);
    const prevNext = next ? statusOf(next.key) : undefined;
    void run(
      async () => {
        await save(now.key, { status: "done" });
        if (next && prevNext === "todo") await save(next.key, { status: "work" });
      },
      `Этап выполнен: ${now.label}`,
      async () => {
        await save(now.key, { status: prevNow });
        if (next && prevNext === "todo") await save(next.key, { status: prevNext });
      },
    );
  };

  const pick = (key: string, status: string) => {
    setMenu(null);
    const prev = statusOf(key);
    if (prev === status) return;
    void run(
      () => save(key, { status }),
      "Статус этапа изменён",
      () => save(key, { status: prev }),
    );
  };

  const openNote = (key: string) => {
    setMenu(null);
    setNoteText(byKey.get(key)?.note ?? "");
    setNoteFor(key);
  };
  const noteStage = TRACK.find((k) => k.key === noteFor);

  return (
    <section className={cn(dxCard(), "h-auto overflow-visible")}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <h3 className="text-base">Текущее состояние работ</h3>
        {s ? (
          <RecordEditButton
            config={stateConfig}
            queries={projectStateQueries}
            item={s}
            icon={false}
            label="Обновить состояние"
          />
        ) : (
          <RecordCreateButton
            config={stateConfig}
            queries={projectStateQueries}
            fixed={{ project }}
            plain
          >
            Обновить состояние
          </RecordCreateButton>
        )}
      </div>

      <div className="mb-1.5 flex justify-between gap-3 text-[12.5px] text-muted">
        <span>Ход работ</span>
        <span>
          <b className="text-ink tabular-nums">{`${doneCount} / ${counted.length}`}</b>
          {` · ${pct}%`}
        </span>
      </div>
      <div className="mb-4 grid grid-cols-12 gap-1" aria-hidden>
        {TRACK.map((k, i) => (
          <i
            key={k.key}
            title={`${i + 1}. ${k.label}`}
            className={cn(
              "h-2 rounded-full transition-colors duration-500",
              SEG[kindOf(statusOf(k.key))],
              i === nowIdx && !allDone && statusOf(k.key) !== "work" && "bg-[#ffb020]/60",
            )}
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        {/* Текущий этап */}
        <div className="relative overflow-hidden rounded-2xl p-4.5 text-white bg-grid-navy">
          <span className="dx-blob -top-16 -right-16 size-50 bg-glow opacity-25" />
          <div className="relative">
            {allDone ? (
              <>
                <p className="text-[12px] font-bold tracking-[0.06em] text-[#9fe9c6] uppercase">
                  Готово
                </p>
                <h4 className="mt-1.5 text-[20px] leading-tight text-white">Все этапы выполнены</h4>
                <p className="mt-2 text-[13px] text-[#c9d8ec]">
                  Объект прошёл все этапы по регламенту.
                </p>
              </>
            ) : (
              <>
                <p className="text-[12px] font-bold tracking-[0.06em] text-[#9fe9c6] uppercase">
                  {statusOf(now.key) === "work" ? "Сейчас идёт" : "Следующий к работе"}
                  {` · ${nowIdx + 1} / ${TRACK.length}`}
                </p>
                <h4 className="mt-1.5 text-[20px] leading-tight text-white">{now.label}</h4>
                {nowRec?.note ? (
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => openNote(now.key)}
                    className="mt-3 flex w-full gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-left text-[13px] leading-snug enabled:cursor-pointer enabled:hover:bg-white/15"
                  >
                    <MessageSquare size={15} className="mt-0.5 flex-none text-[#9fe9c6]" />
                    <span className="min-w-0 break-words">{nowRec.note}</span>
                  </button>
                ) : (
                  <p className="mt-3 text-[13px] text-[#b9c8de]">
                    {canEdit
                      ? "Заметки нет. Напишите, что мешает или что осталось."
                      : "Заметки нет."}
                  </p>
                )}
                {next && (
                  <p className="mt-3 text-[12.5px] text-[#c9d8ec]">
                    <span>Следующий:</span> <b className="text-white">{next.label}</b>
                  </p>
                )}
                {canEdit && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button variant="primary" size="sm" disabled={busy} onClick={finishNow}>
                      <Check size={15} /> Этап выполнен
                    </Button>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => openNote(now.key)}
                      className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                    >
                      <MessageSquare size={15} /> Заметка
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Все этапы */}
        <div className="min-w-0">
          <ol
            aria-label="Этапы проекта"
            className={cn(
              "grid content-start gap-x-5 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[repeat(6,auto)]",
              isLoading && "animate-pulse opacity-60",
            )}
          >
            {TRACK.map((k, i) => {
              const rec = byKey.get(k.key);
              const st = statusOf(k.key);
              const kind = kindOf(st);
              const isNow = i === nowIdx && !allDone;
              const Icon = kind === "done" ? Check : null;
              const chipLabel = SHORT[st] ?? stageStatuses.find((o) => o.code === st)?.label;
              return (
                <li
                  key={k.key}
                  className="relative border-b border-line last:border-0 sm:[&:nth-child(6)]:border-0"
                >
                  <button
                    type="button"
                    disabled={!canEdit || busy}
                    aria-haspopup={canEdit ? "menu" : undefined}
                    aria-expanded={menu === k.key}
                    aria-current={isNow ? "step" : undefined}
                    onClick={() => setMenu(menu === k.key ? null : k.key)}
                    title={rec?.note ? `${k.label} — ${rec.note}` : k.label}
                    className={cn(
                      "-mx-2 flex w-[calc(100%+1rem)] items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[13px] leading-snug transition-colors",
                      canEdit && "cursor-pointer hover:bg-surface2",
                      menu === k.key && "bg-surface2",
                      !canEdit && "disabled:opacity-100",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-[22px] flex-none place-items-center rounded-full border-2 text-[11px] font-bold",
                        DOT[kind],
                        isNow && kind !== "work" && "border-[#ffb020] text-[#ffb020]",
                      )}
                    >
                      {Icon ? <Icon size={13} strokeWidth={3} /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block break-words",
                          kind === "todo" && !isNow && "text-muted",
                          kind === "skip" && "text-muted",
                          st === "excluded" && "line-through decoration-muted/50",
                          isNow && "font-bold text-warn-ink",
                        )}
                      >
                        {k.label}
                      </span>
                      {rec?.note && !isNow && (
                        <small className="mt-0.5 flex items-center gap-1 text-[11.5px] text-muted">
                          <MessageSquare size={11} className="flex-none" />
                          <span className="truncate">{rec.note}</span>
                        </small>
                      )}
                    </span>
                    {st !== "todo" && chipLabel ? (
                      <span
                        className={cn(
                          "flex-none rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap",
                          CHIP[st],
                        )}
                      >
                        {chipLabel}
                      </span>
                    ) : (
                      canEdit && <Ellipsis size={16} className="flex-none text-muted" />
                    )}
                  </button>
                  {menu === k.key && (
                    <StatusMenu
                      value={st}
                      onPick={(v) => pick(k.key, v)}
                      onNote={() => openNote(k.key)}
                      onClose={() => setMenu(null)}
                    />
                  )}
                </li>
              );
            })}
          </ol>
          {canEdit && (
            <p className="mt-2 text-[12px] text-muted">
              Нажмите на этап, чтобы поменять статус или добавить заметку.
            </p>
          )}
        </div>
      </div>

      <Modal
        open={!!noteFor}
        onOpenChange={(o) => !o && setNoteFor(null)}
        title="Заметка к этапу"
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const key = noteFor!;
            const prev = byKey.get(key)?.note ?? "";
            setNoteFor(null);
            void run(
              () => save(key, { note: noteText.trim() }),
              "Заметка сохранена",
              () => save(key, { note: prev }),
            );
          }}
          className="space-y-3"
        >
          <p className="text-[13px] font-semibold">{noteStage?.label}</p>
          <textarea
            rows={4}
            autoFocus
            maxLength={500}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Что мешает или что осталось сделать"
            className="w-full rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[15px] outline-none focus:border-green"
          />
          <div className="flex justify-end gap-2">
            <Button onClick={() => setNoteFor(null)}>Отмена</Button>
            <Button type="submit" variant="primary" disabled={busy}>
              Сохранить
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
