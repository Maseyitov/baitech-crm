import { useState } from "react";
import { toast } from "sonner";
import { UserName } from "@/entities/employee";
import { ProjectLink } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { blockerQueries, blockerStatuses, siteTone } from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { Alert, BkTable, Button, Card, Chips, DueDate, StatusBadge } from "@/shared/ui";
import { RecordCreateButton, RecordEditButton } from "@/widgets/dictionary";
import { blockerConfig } from "@/widgets/site-work";

type Status = "open" | "closed" | "all";

const config = { ...blockerConfig, noun: { one: "препятствие", acc: "препятствие" } };

/** «Препятствия» по всем объектам, как ops/blockers.html у бэкенда. */
export function AllBlockers() {
  const [status, setStatus] = useState<Status>("open");
  const canEdit = usePermission(blockerConfig.editPerm ?? "");
  const { data, isPending, error } = blockerQueries.useList({
    page_size: 500,
    ordering: "due",
    ...(status !== "all" && { status }),
  });
  const update = blockerQueries.useUpdate();
  const rows = (data?.results ?? []).filter((b) => status === "all" || b.status === status);
  const today = new Date().toISOString().slice(0, 10);

  const toggle = (id: number, open: boolean) =>
    update.mutate(
      { id, data: open ? { status: "closed" } : { status: "open" } },
      {
        onSuccess: () => toast.success(open ? "Препятствие снято" : "Препятствие возвращено"),
        onError: (e) => toast.error(getErrorMessage(e)),
      },
    );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1">
          <Chips
            items={[
              ["open", "Открытые"],
              ["closed", "Снятые"],
              ["all", "Все"],
            ]}
            value={status}
            onChange={setStatus}
          />
        </div>
        <RecordCreateButton config={config} queries={blockerQueries}>
          Добавить препятствие
        </RecordCreateButton>
      </div>
      <Card className="p-0">
        {error ? (
          <Alert>{getErrorMessage(error)}</Alert>
        ) : (
          <BkTable
            head={["Объект", "Препятствие", "Что нужно", "Ответственный", "Срок", "Статус", ""]}
            empty={isPending ? "Загружаем…" : "Препятствий нет"}
            hasRows={rows.length > 0}
          >
            {rows.map((b) => {
              const open = b.status === "open";
              const overdue = open && !!b.due && b.due < today;
              return (
                <tr key={b.id} className="align-top hover:bg-row-hover">
                  <td className="px-3 py-2.5">
                    <ProjectLink id={b.project} />
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-semibold">{b.title}</div>
                    {(b.system || b.area) && (
                      <div className="text-[12px] text-muted">
                        {[b.system, b.area].filter(Boolean).join(" · ")}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2.5">{b.need || "—"}</td>
                  <td className="px-3 py-2.5">{b.resp ? <UserName id={b.resp} /> : "—"}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <DueDate value={b.due} done={!open} />
                    {overdue && (
                      <span className="ml-1.5 rounded-full bg-bad-soft px-1.5 text-[11px] font-semibold text-bad">
                        просрочено
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge options={blockerStatuses} tones={siteTone} code={b.status} />
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {canEdit && (
                      <span className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          disabled={update.isPending}
                          onClick={() => toggle(b.id, open)}
                        >
                          {open ? "Снять" : "Вернуть"}
                        </Button>
                        <RecordEditButton
                          config={config}
                          queries={blockerQueries}
                          item={b}
                          compact
                        />
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </BkTable>
        )}
      </Card>
    </div>
  );
}
