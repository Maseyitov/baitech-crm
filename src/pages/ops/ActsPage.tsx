import { Link, Navigate, useParams } from "react-router";
import {
  actForms,
  actQueries,
  actStatuses,
  payKitQueries,
  payKitStatuses,
} from "@/entities/finance";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Badge, BkTable, Card, Money, Td } from "@/shared/ui";

import { linkCls, useListFilter, useProjects } from "./filter";
import { AddPick, FilterRow, Guard, HubTabs } from "./ui/kit";

const TABS = [
  { to: "/acts/list", label: "Акты" },
  { to: "/acts/pay-kits", label: "Платёжные комплекты" },
];
const label = (o: { code: string; label: string }[], c: string) =>
  o.find((x) => x.code === c)?.label ?? c;

function ActsList() {
  const q = actQueries.useList({ ...LOOKUP_PAGE, ordering: "-created_at" });
  const { name } = useProjects();
  const f = useListFilter();
  const rows = (q.data?.results ?? []).filter((a) =>
    f.test(a, [a.number, a.period, name(a.project), label(actForms, a.form)]),
  );
  return (
    <>
      <FilterRow
        value={f.draft}
        onChange={f.setDraft}
        onApply={f.apply}
        statuses={actStatuses}
        add={<AddPick kind="act" label="+ Добавить" />}
      />
      {q.error && <Alert>{getErrorMessage(q.error)}</Alert>}
      <Card className="p-0">
        <BkTable
          head={["Форма", "Номер", "Объект", "Период", "Сумма", "Статус"]}
          right={[4]}
          hasRows={rows.length > 0}
          empty={q.isLoading ? "Загрузка…" : "Актов нет"}
        >
          {rows.map((a) => (
            <tr key={a.id} className="pop-in">
              <Td>
                <Link to={`/projects/${a.project}/acts`} className={linkCls}>
                  {label(actForms, a.form)}
                </Link>
              </Td>
              <Td>{a.number || "—"}</Td>
              <Td className="min-w-[180px]">{name(a.project) || `Объект №${a.project}`}</Td>
              <Td>{a.period || "—"}</Td>
              <Td right>
                <Money value={a.amount} currency="KGS" />
              </Td>
              <Td>
                <Badge tone={a.status === "accepted" ? "ok" : "neutral"}>
                  {a.status === "accepted" && "✓ "}
                  {label(actStatuses, a.status)}
                </Badge>
              </Td>
            </tr>
          ))}
        </BkTable>
      </Card>
      <p className="text-[13px] text-muted">Показано {rows.length}.</p>
    </>
  );
}

function KitsList() {
  const q = payKitQueries.useList({ ...LOOKUP_PAGE });
  const acts = actQueries.useList({ ...LOOKUP_PAGE }).data?.results ?? [];
  const { name } = useProjects();
  const f = useListFilter();
  const rows = (q.data?.results ?? []).filter((k) =>
    f.test(k, [k.title, k.missing, name(k.project)]),
  );
  return (
    <>
      <FilterRow
        value={f.draft}
        onChange={f.setDraft}
        onApply={f.apply}
        statuses={payKitStatuses}
        add={<AddPick kind="kit" label="+ Добавить" />}
      />
      {q.error && <Alert>{getErrorMessage(q.error)}</Alert>}
      <Card className="p-0">
        <BkTable
          head={["Комплект", "Объект", "Акт", "Чего не хватает", "Статус"]}
          hasRows={rows.length > 0}
          empty={q.isLoading ? "Загрузка…" : "Комплектов нет"}
        >
          {rows.map((k) => {
            const act = acts.find((a) => a.id === k.act);
            return (
              <tr key={k.id} className="pop-in">
                <Td className="min-w-[160px]">
                  <Link to={`/projects/${k.project}/finance#kits`} className={linkCls}>
                    {k.title}
                  </Link>
                </Td>
                <Td className="min-w-[180px]">{name(k.project) || `Объект №${k.project}`}</Td>
                <Td>
                  {k.act ? (
                    <Link to={`/projects/${k.project}/acts`} className={linkCls}>
                      {act?.number || `№${k.act}`}
                    </Link>
                  ) : (
                    "—"
                  )}
                </Td>
                <Td>{k.missing || "—"}</Td>
                <Td>
                  <Badge tone={k.status === "paid" ? "ok" : "neutral"}>
                    {label(payKitStatuses, k.status)}
                  </Badge>
                </Td>
              </tr>
            );
          })}
        </BkTable>
      </Card>
      <p className="text-[13px] text-muted">Показано {rows.length}.</p>
    </>
  );
}

/** «Акты и АВР»: вкладки Акты / Платёжные комплекты, как finance/acts_list.html. */
export function ActsPage() {
  const tab = useParams().tab;
  if (tab !== "list" && tab !== "pay-kits") return <Navigate to="/acts/list" replace />;
  return (
    <Guard perm="fin.docs">
      <div className="space-y-4">
        <HubTabs items={TABS} />
        <div key={tab} className="tab-in space-y-3">
          {tab === "list" ? <ActsList /> : <KitsList />}
        </div>
      </div>
    </Guard>
  );
}
