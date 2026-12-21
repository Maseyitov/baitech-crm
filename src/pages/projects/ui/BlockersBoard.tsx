import { UserName } from "@/entities/employee";
import { usePermission } from "@/entities/session";
import { blockerQueries, blockerStatuses, siteTone, type Blocker } from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Card, DueDate, StatusBadge } from "@/shared/ui";
import { InlineCreate, RecordEditButton, type DictionaryConfig } from "@/widgets/dictionary";
import { blockerConfig } from "@/widgets/site-work";
import { useProject } from "../model/context";
import { AddTop, BkTable } from "./bk";

/** Поля и подписи формы — как в «Записать препятствие» на бэкенде. */
const formConfig: DictionaryConfig<Blocker> = {
  ...blockerConfig,
  fields: [
    { name: "title", label: "Препятствие", required: true },
    { name: "system", label: "Система" },
    { name: "area", label: "Участок" },
    { name: "need", label: "Что нужно для снятия" },
    { name: "resp", label: "Ответственный", type: "user" },
    { name: "due", label: "Срок", type: "date" },
  ],
};

/** «Препятствия» один в один с бэкендом: таблица и форма «Записать препятствие» под ней. */
export function BlockersBoard() {
  const p = useProject();
  const canAdd = usePermission(blockerConfig.createPerm ?? blockerConfig.editPerm ?? "");
  const { data, error } = blockerQueries.useList({
    ...LOOKUP_PAGE,
    project: p.id,
    ordering: "due",
  });
  const rows = data?.results ?? [];
  return (
    <>
      {canAdd && <AddTop target="blocker-new" />}
      <Card className="p-0">
        {error ? (
          <Alert>{getErrorMessage(error)}</Alert>
        ) : (
          <BkTable
            head={["Препятствие", "Что нужно", "Ответственный", "Срок", "Статус", ""]}
            empty="Препятствий нет"
            hasRows={rows.length > 0}
          >
            {rows.map((b) => (
              <tr key={b.id} className="align-top hover:bg-row-hover">
                <td className="px-3 py-2">
                  <div className="font-semibold">{b.title}</div>
                  {(b.system || b.area) && (
                    <div className="text-[12px] text-muted">
                      {[b.system, b.area].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </td>
                <td className="px-3 py-2">{b.need || "—"}</td>
                <td className="px-3 py-2">{b.resp ? <UserName id={b.resp} /> : "—"}</td>
                <td className="px-3 py-2">
                  <DueDate value={b.due} done={b.status === "closed"} />
                </td>
                <td className="px-3 py-2">
                  <StatusBadge options={blockerStatuses} tones={siteTone} code={b.status} />
                </td>
                <td className="px-3 py-1.5 text-right">
                  <RecordEditButton
                    config={blockerConfig}
                    queries={blockerQueries}
                    item={b}
                    compact
                  />
                </td>
              </tr>
            ))}
          </BkTable>
        )}
      </Card>
      <InlineCreate
        id="blocker-new"
        narrow
        title="Записать препятствие"
        config={formConfig}
        queries={blockerQueries}
        fixed={{ project: p.id }}
      />
    </>
  );
}
