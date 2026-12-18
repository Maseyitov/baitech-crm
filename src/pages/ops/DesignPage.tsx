import { useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import dayjs from "dayjs";
import { useEmployeeDirectory } from "@/entities/employee";
import { projectStatuses, useProjectSummary, type Project } from "@/entities/project";
import {
  currentStage,
  designQueries,
  designStatuses,
  projectStateQueries,
  stageQueries,
  TRACK,
  type DesignSection,
} from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Badge, BkTable, Button, Card, DateText, Input, Td } from "@/shared/ui";
import { linkCls, useProjects } from "./filter";
import { AddPick, Guard, HubTabs, TopRight } from "./ui/kit";

const TABS = [
  { to: "/design/board", label: "Доска проектов" },
  { to: "/design/registry", label: "Реестр проектов" },
  { to: "/design/load", label: "Загрузка проектировщиков" },
];
const colTone: Record<string, string> = {
  todo: "border-t-accent-line",
  work: "border-t-accent-line",
  review: "border-t-accent-line",
  done: "border-t-green",
  hold: "border-t-green",
};
const late = (s: DesignSection) =>
  !!s.due && s.status !== "done" && dayjs(s.due).isBefore(dayjs(), "day");

const useSections = () => designQueries.useList({ ...LOOKUP_PAGE, ordering: "due" });

function Board() {
  const q = useSections();
  const { name } = useProjects();
  const { nameOf } = useEmployeeDirectory();
  const all = q.data?.results ?? [];
  return (
    <>
      {q.error && <Alert>{getErrorMessage(q.error)}</Alert>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {designStatuses.map((c) => {
          const items = all.filter((s) => s.status === c.code);
          return (
            <section
              key={c.code}
              className={cn(
                "min-w-0 rounded-card border border-t-[3px] border-line bg-surface p-3 shadow-card",
                colTone[c.code],
              )}
            >
              <h4 className="mb-2 font-head text-[14px] font-bold">
                {c.label} · {items.length}
              </h4>
              <div className="space-y-2">
                {items.map((s) => (
                  <Link
                    key={s.id}
                    to={`/projects/${s.project}/sections`}
                    className="pop-in flex flex-col gap-0.5 rounded-ctl border border-line bg-surface2 p-2.5 text-[13.5px] transition-colors hover:border-green"
                  >
                    <b className="break-words">{s.name}</b>
                    <span className="text-[12.5px] text-muted">{name(s.project)}</span>
                    <span className="text-[12.5px]">{nameOf(s.designer) || "—"}</span>
                    {late(s) ? (
                      <span>
                        <Badge tone="bad">✕ просрочен</Badge>
                      </span>
                    ) : (
                      s.due && (
                        <span className="text-[12.5px] text-muted">
                          {dayjs(s.due).format("DD.MM.YYYY")}
                        </span>
                      )
                    )}
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

function Ready({ id }: { id: number }) {
  const v = useProjectSummary(id).data?.readiness?.v;
  return v == null ? <span className="text-muted">—</span> : <>{v}%</>;
}

function Registry() {
  const { list } = useProjects();
  const { nameOf } = useEmployeeDirectory();
  const states = projectStateQueries.useList({ ...LOOKUP_PAGE, ordering: "-updated_at" }).data
    ?.results;
  const stages = stageQueries.useList(LOOKUP_PAGE).data?.results ?? [];
  const [draft, setDraft] = useState("");
  const [q, setQ] = useState("");
  const stageOf = (p: Project) => {
    const s = states?.find((x) => x.project === p.id)?.stage;
    if (s) return s;
    const own = stages.filter((x) => x.project === p.id);
    return own.length ? TRACK[currentStage(own)]?.label : "—";
  };
  const t = q.trim().toLowerCase();
  const rows = list.filter(
    (p) => !t || [p.name, p.code, p.customer].some((x) => (x ?? "").toLowerCase().includes(t)),
  );
  return (
    <>
      <form
        className="flex flex-col items-start gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setQ(draft);
        }}
      >
        <Input
          type="search"
          aria-label="Найти объект"
          placeholder="Найти объект"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <Button type="submit" size="sm">
          Найти
        </Button>
      </form>
      <Card className="p-0">
        <BkTable
          head={[
            "Код",
            "Объект",
            "Заказчик",
            "Этап",
            "Руководитель",
            "Готовность",
            "Срок",
            "Статус",
          ]}
          hasRows={rows.length > 0}
          empty="Объектов нет"
        >
          {rows.map((p) => (
            <tr key={p.id} className="pop-in">
              <Td>{p.code || "—"}</Td>
              <Td className="min-w-[180px]">
                <Link to={`/projects/${p.id}`} className={linkCls}>
                  {p.name}
                </Link>
              </Td>
              <Td className="min-w-[160px]">{p.customer || "—"}</Td>
              <Td className="min-w-[120px]">{stageOf(p)}</Td>
              <Td>{nameOf(p.pm) || "—"}</Td>
              <Td>
                <Ready id={p.id} />
              </Td>
              <Td className="text-[13px]">
                <DateText value={p.plan_end} />
              </Td>
              <Td>
                <Badge>{projectStatuses.find((s) => s.code === p.status)?.label ?? p.status}</Badge>
              </Td>
            </tr>
          ))}
        </BkTable>
      </Card>
    </>
  );
}

function Load() {
  const q = useSections();
  const { name } = useProjects();
  const { nameOf } = useEmployeeDirectory();
  const active = (q.data?.results ?? []).filter((s) => s.status !== "done");
  const groups = [...new Set(active.map((s) => s.designer))].map((d) => {
    const items = active.filter((s) => s.designer === d);
    return { d, items, late: items.filter(late).length };
  });
  return (
    <Card>
      <h2 className="mb-3 font-head text-[20px] font-bold">Загрузка проектировщиков</h2>
      <BkTable
        head={["Проектировщик", "В работе", "Просрочено", "Разделы"]}
        hasRows={groups.length > 0}
        empty={q.isLoading ? "Загрузка…" : "Нет активных разделов"}
        plainEmpty
      >
        {groups.map((g) => (
          <tr key={g.d ?? 0} className="pop-in">
            <Td className="font-semibold">{nameOf(g.d) || "—"}</Td>
            <Td>{g.items.length}</Td>
            <Td className={g.late ? "font-semibold text-bad" : ""}>{g.late}</Td>
            <Td className="min-w-[220px]">
              {g.items.map((s, i) => (
                <span key={s.id}>
                  <Link to={`/projects/${s.project}/sections`} className={linkCls}>
                    {name(s.project)}: {s.name}
                  </Link>
                  {i < g.items.length - 1 && "; "}
                </span>
              ))}
            </Td>
          </tr>
        ))}
      </BkTable>
    </Card>
  );
}

/** «Проектирование и ПТО»: доска, реестр и загрузка, как ops/_hub_design.html. */
export function DesignPage() {
  const tab = useParams().tab;
  if (tab !== "board" && tab !== "registry" && tab !== "load")
    return <Navigate to="/design/board" replace />;
  return (
    <Guard perm="projects.view">
      <div className="space-y-4">
        <TopRight>
          <AddPick kind="section" label="+ Добавить раздел" />
        </TopRight>
        <HubTabs items={TABS} />
        <div key={tab} className="tab-in space-y-3">
          {tab === "board" ? <Board /> : tab === "registry" ? <Registry /> : <Load />}
        </div>
      </div>
    </Guard>
  );
}
