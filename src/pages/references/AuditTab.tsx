import { useState } from "react";
import dayjs from "dayjs";
import { auditActions, auditTone, useAuditLog, type AuditEntry } from "@/entities/audit";
import { getErrorMessage } from "@/shared/api";
import { DEFAULT_PAGE_SIZE, useListParams } from "@/shared/lib/useListParams";
import {
  Alert,
  HeadCard,
  Badge,
  Button,
  DataTable,
  Empty,
  Modal,
  Pagination,
  SearchInput,
  Select,
  Toolbar,
  type Column,
} from "@/shared/ui";

/** Детали одной строкой: «ключ: значение» через точку с запятой. */
function brief(details: unknown): string {
  if (typeof details !== "object" || details === null) return String(details);
  return Object.entries(details as Record<string, unknown>)
    .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
    .join("; ");
}

function Details({ entry }: { entry: AuditEntry }) {
  const [open, setOpen] = useState(false);
  if (
    entry.details == null ||
    (typeof entry.details === "object" && Object.keys(entry.details).length === 0)
  )
    return null;
  const short = brief(entry.details);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Показать подробности"
        className="line-clamp-2 cursor-pointer text-left text-[13px] [overflow-wrap:anywhere] text-muted hover:text-ink"
      >
        {short}
      </button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={auditActions[entry.action] ?? entry.action}
        size="md"
      >
        <pre className="overflow-x-auto rounded-ctl bg-surface2 p-3 text-[13px] whitespace-pre-wrap">
          {JSON.stringify(entry.details, null, 2)}
        </pre>
      </Modal>
    </>
  );
}

export function AuditTab() {
  const list = useListParams(["action", "actor"] as const);
  const { data, isFetching, isError, error } = useAuditLog({
    ...list.query,
    ordering: list.ordering || "-created_at",
  });

  const columns: Column<AuditEntry>[] = [
    {
      key: "at",
      header: "Когда",
      sort: "created_at",
      cell: (e) => dayjs(e.created_at).format("DD.MM.YYYY HH:mm:ss"),
      className: "whitespace-nowrap tabular-nums",
    },
    {
      key: "actor",
      header: "Кто",
      cell: (e) =>
        e.actor ? (
          <button
            type="button"
            onClick={() => list.set({ actor: e.actor })}
            className="cursor-pointer text-left font-medium hover:text-green"
            title="Показать все действия этого сотрудника"
          >
            {e.actor_label}
          </button>
        ) : (
          <span className="text-muted">{e.actor_label || "—"}</span>
        ),
    },
    {
      key: "action",
      header: "Действие",
      cell: (e) => <Badge tone={auditTone(e.action)}>{auditActions[e.action] ?? e.action}</Badge>,
    },
    {
      key: "target",
      header: "Над кем",
      cell: (e) => e.target_label || <span className="text-muted">—</span>,
    },
    {
      key: "ip",
      header: "IP",
      cell: (e) => <span className="text-muted tabular-nums">{e.ip ?? "—"}</span>,
      className: "whitespace-nowrap",
    },
    {
      key: "details",
      header: "Детали",
      cell: (e) => <Details entry={e} />,
      className: "min-w-56 max-w-md",
    },
  ];

  return (
    <div className="space-y-3.5">
      <HeadCard title="Журнал действий" />
      <Toolbar>
        <SearchInput
          value={list.search}
          onChange={(search) => list.set({ search })}
          placeholder="Кто или над чем"
        />
        <Select
          className="w-auto max-w-72"
          value={list.values.action}
          onChange={(e) => list.set({ action: e.target.value })}
          aria-label="Действие"
        >
          <option value="">Все действия</option>
          {Object.entries(auditActions).map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </Select>
        {list.values.actor && (
          <Button size="sm" onClick={() => list.set({ actor: null })}>
            Сбросить фильтр по сотруднику ✕
          </Button>
        )}
      </Toolbar>
      {isError ? (
        <Alert>{getErrorMessage(error)}</Alert>
      ) : (
        <div className="space-y-3">
          <DataTable
            rows={data?.results}
            columns={columns}
            rowKey={(e) => e.id}
            loading={isFetching}
            ordering={list.ordering || "-created_at"}
            onOrderingChange={(o) => list.set({ ordering: o })}
            empty={<Empty title="Записей нет">Попробуйте изменить фильтры.</Empty>}
          />
          {data && (
            <Pagination
              count={data.count}
              page={list.page}
              pageSize={DEFAULT_PAGE_SIZE}
              onPage={(page) => list.set({ page })}
            />
          )}
        </div>
      )}
    </div>
  );
}
