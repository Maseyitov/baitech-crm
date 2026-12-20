import { Link, useParams } from "react-router";
import dayjs from "dayjs";
import { ArrowLeft, Printer } from "lucide-react";
import { crewQueries } from "@/entities/crew";
import { useEmployeeDirectory } from "@/entities/employee";
import { planItemQueries } from "@/entities/plan";
import { ProjectLink } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { getErrorMessage, statusOf } from "@/shared/api";
import { Alert, Button, Card, Empty } from "@/shared/ui";
import { n, qty } from "./ui/lib";

const th =
  "border-b border-line bg-surface2 px-3 py-2 text-left text-[12.5px] font-semibold text-muted";
const td = "border-b border-line px-3 py-2";

/** «Акт закрытия работ» бригады для печати, как teams/act.html у бэкенда. */
export function CrewAct() {
  const id = Number(useParams().id);
  const crewQ = crewQueries.useItem(id);
  const crew = crewQ.data;
  const money = usePermission("fin.crewpay");
  const { nameOf } = useEmployeeDirectory();
  const rows = (planItemQueries.useList({ ...LOOKUP_PAGE, crew: id }).data?.results ?? []).filter(
    (i) => i.crew === id && n(i.closed) > 0,
  );
  const total = rows.reduce((s, i) => s + n(i.closed) * n(i.rate), 0);

  if (crewQ.isError)
    return (
      <Card>
        {statusOf(crewQ.error) === 404 ? (
          <Empty title="Команда не найдена">Возможно, её удалили.</Empty>
        ) : (
          <Alert>{getErrorMessage(crewQ.error)}</Alert>
        )}
      </Card>
    );

  return (
    <div className="space-y-3">
      <Link to={`/teams/crews/${id}`} className="no-print">
        <Button size="sm">
          <ArrowLeft size={15} /> Объёмы и расчёты
        </Button>
      </Link>
      <Card>
        <h1 className="font-head text-[22px] font-bold">Акт закрытия работ</h1>
        <p className="mt-1">
          Команда: <b>{crew?.name ?? "…"}</b>
          {crew?.chief && <> · ответственный: {nameOf(crew.chief)}</>} ·{" "}
          {dayjs().format("DD.MM.YYYY")}
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr>
                <th className={th}>Объект</th>
                <th className={th}>Работа</th>
                <th className={th}>Ед.</th>
                <th className={th}>Закрыто</th>
                {money && (
                  <>
                    <th className={th}>Расценка</th>
                    <th className={th}>Сумма</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id}>
                  <td className={td}>
                    <ProjectLink id={i.project} />
                  </td>
                  <td className={td}>{i.title}</td>
                  <td className={td}>{i.unit}</td>
                  <td className={td}>{qty(n(i.closed))}</td>
                  {money && (
                    <>
                      <td className={td}>{qty(n(i.rate))}</td>
                      <td className={td}>{qty(Math.round(n(i.closed) * n(i.rate) * 100) / 100)}</td>
                    </>
                  )}
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={6} className={`${td} text-muted`}>
                    Закрытых работ нет
                  </td>
                </tr>
              )}
            </tbody>
            {money && (
              <tfoot>
                <tr>
                  <th colSpan={5} className="px-3 py-2 text-left">
                    Итого
                  </th>
                  <th className="px-3 py-2 text-left">{qty(Math.round(total * 100) / 100)}</th>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <p className="mt-8">Бригадир: ____________ &nbsp; Проверил: ____________</p>
        <Button className="no-print mt-4" variant="primary" onClick={() => window.print()}>
          <Printer size={16} /> Печать
        </Button>
      </Card>
    </div>
  );
}
