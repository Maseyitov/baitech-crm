import { Link } from "react-router";
import { UserName } from "@/entities/employee";
import { remarkQueries, remarkStatuses } from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, BkTable, Card, DateText, Td } from "@/shared/ui";
import { linkCls, useProjects } from "./filter";
import { AddPick, Guard, TopRight } from "./ui/kit";

const label = (o: { code: string; label: string }[], c: string) =>
  o.find((x) => x.code === c)?.label ?? c;

/** «Комментарии и замечания»: замечания всех объектов; добавление — через выбор объекта. */
export function RemarksPage() {
  const q = remarkQueries.useList({ ...LOOKUP_PAGE, ordering: "-created_at" });
  const { name } = useProjects();
  const rows = q.data?.results ?? [];
  return (
    <Guard perm="projects.view">
      <div className="space-y-4">
        <TopRight>
          <AddPick kind="remark" label="+ Добавить замечание" />
        </TopRight>
        {q.error && <Alert>{getErrorMessage(q.error)}</Alert>}
        <Card className="p-0">
          <BkTable
            head={["Объект", "Замечание", "Статус", "Автор", "Дата"]}
            hasRows={rows.length > 0}
            empty={q.isLoading ? "Загрузка…" : "Замечаний нет"}
          >
            {rows.map((r) => (
              <tr key={r.id} className="pop-in">
                <Td className="min-w-[180px]">
                  <Link to={`/projects/${r.project}/remarks`} className={linkCls}>
                    {name(r.project) || `Объект №${r.project}`}
                  </Link>
                </Td>
                <Td className="min-w-[200px] font-semibold">
                  {r.text}
                  {(r.system || r.area) && (
                    <div className="text-[12.5px] font-normal text-muted">
                      {[r.system, r.area].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </Td>
                <Td className="whitespace-nowrap">{label(remarkStatuses, r.status)}</Td>
                <Td>
                  <UserName id={r.author} />
                </Td>
                <Td className="text-[13px]">
                  <DateText value={r.created_at} />
                </Td>
              </tr>
            ))}
          </BkTable>
        </Card>
      </div>
    </Guard>
  );
}
