import { Link } from "react-router";
import { docKinds, documentQueries } from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, BkTable, Card, DateText, Td } from "@/shared/ui";
import { linkCls, useProjects } from "./filter";
import { AddPick, Guard, TopRight } from "./ui/kit";

/** «Документооборот»: документы всех объектов; загрузка — на странице выбранного объекта. */
export function DocumentsPage() {
  const q = documentQueries.useList({ ...LOOKUP_PAGE, ordering: "-uploaded_at" });
  const { name } = useProjects();
  const rows = q.data?.results ?? [];
  return (
    <Guard perm="projects.view">
      <div className="space-y-4">
        <TopRight>
          <AddPick kind="document" label="+ Добавить документ" />
        </TopRight>
        {q.error && <Alert>{getErrorMessage(q.error)}</Alert>}
        <Card className="p-0">
          <BkTable
            head={["Объект", "Документ", "Вид", "Дата"]}
            hasRows={rows.length > 0}
            empty={q.isLoading ? "Загрузка…" : "Записей нет"}
          >
            {rows.map((d) => (
              <tr key={d.id} className="pop-in">
                <Td className="min-w-[180px]">
                  <Link to={`/projects/${d.project}/documents`} className={linkCls}>
                    {name(d.project) || `Объект №${d.project}`}
                  </Link>
                </Td>
                <Td className="min-w-[180px] font-semibold">
                  {d.title}
                  {d.number && <span className="ml-1 font-normal text-muted">№ {d.number}</span>}
                </Td>
                <Td>{docKinds.find((k) => k.code === d.kind)?.label ?? d.kind}</Td>
                <Td className="text-[13px]">
                  <DateText value={d.doc_date ?? d.uploaded_at} />
                </Td>
              </tr>
            ))}
          </BkTable>
        </Card>
      </div>
    </Guard>
  );
}
