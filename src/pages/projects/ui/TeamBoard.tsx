import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Plus, Star } from "lucide-react";
import { UserName, useEmployeeDirectory } from "@/entities/employee";
import { crewMemberQueries, crewQueries, projectTeamQueries } from "@/entities/crew";
import { planItemQueries } from "@/entities/plan";
import { accessQueries, accessSections, memberQueries } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Button, Card } from "@/shared/ui";
import { useProject } from "../model/context";
import { HeaderExtra, Hint } from "./bk";

const err = (e: unknown) => toast.error(getErrorMessage(e));

/** «Команда»: кто из сотрудников объекта какие разделы видит — галочки и «Сохранить». */
function AccessMatrix({ project }: { project: number }) {
  const members = memberQueries.useList({ ...LOOKUP_PAGE, project }).data?.results ?? [];
  const access = accessQueries.useList({ ...LOOKUP_PAGE, project }).data?.results ?? [];
  const create = accessQueries.useCreate();
  const remove = accessQueries.useRemove();
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const has = (u: number, s: string) =>
    changed[`${u}:${s}`] ?? access.some((a) => a.user === u && a.section === s);
  const save = async () => {
    try {
      for (const [key, on] of Object.entries(changed)) {
        const [u, s] = key.split(":");
        const cur = access.find((a) => a.user === Number(u) && a.section === s);
        if (on && !cur) await create.mutateAsync({ project, user: Number(u), section: s } as never);
        if (!on && cur) await remove.mutateAsync(cur.id);
      }
      setChanged({});
      toast.success("Доступ сохранён");
    } catch (e) {
      err(e);
    }
  };
  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead>
            <tr>
              <th className="border-b border-line bg-surface2 px-3 py-2.5 text-left text-[12.5px] font-semibold text-muted">
                Сотрудник
              </th>
              {accessSections.map((s) => (
                <th
                  key={s.code}
                  className="border-b border-line bg-surface2 px-3 py-2.5 text-center text-[12.5px] font-semibold text-muted"
                >
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td className="border-b border-line px-3 py-3.5 font-semibold">
                  <UserName id={m.user} />
                  <div className="text-[12.5px] font-normal text-muted">Сотрудник</div>
                </td>
                {accessSections.map((s) => (
                  <td key={s.code} className="border-b border-line px-3 py-3.5 text-center">
                    <input
                      type="checkbox"
                      className="size-4 accent-green"
                      checked={has(m.user, s.code)}
                      onChange={(e) =>
                        setChanged((c) => ({ ...c, [`${m.user}:${s.code}`]: e.target.checked }))
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
            {!members.length && (
              <tr>
                <td colSpan={accessSections.length + 1} className="px-3 py-2.5 text-muted">
                  Сотрудники к объекту не добавлены.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Button
        variant="primary"
        className="mt-3"
        disabled={!Object.keys(changed).length || create.isPending || remove.isPending}
        onClick={save}
      >
        Сохранить
      </Button>
    </Card>
  );
}

function Stat({ n, label, line }: { n: number; label: string; line: string }) {
  return (
    <div
      className={cn(
        "rounded-card border border-l-[3px] border-line bg-surface2/60 px-3.5 py-2.5",
        line,
      )}
    >
      <div className={"font-head text-[22px] font-bold tabular-nums"}>{n}</div>
      <div className="text-[12.5px] text-muted">{label}</div>
    </div>
  );
}

/** «Команда и бригады» как на бэкенде. */
export function TeamBoard() {
  const p = useProject();
  const canEdit = usePermission("projects.edit");
  const canAccess = usePermission("access.manage");
  const { nameOf } = useEmployeeDirectory();
  const links = projectTeamQueries.useList({ ...LOOKUP_PAGE, project: p.id }).data?.results ?? [];
  const crews = crewQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }).data?.results ?? [];
  const people = crewMemberQueries.useList(LOOKUP_PAGE).data?.results ?? [];
  const plan = planItemQueries.useList({ ...LOOKUP_PAGE, project: p.id }).data?.results ?? [];
  const send = projectTeamQueries.useCreate();
  const unsend = projectTeamQueries.useRemove();
  const [pick, setPick] = useState("");
  const sent = new Set(links.map((l) => l.team));
  const available = crews.filter((c) => !sent.has(c.id));

  return (
    <>
      <HeaderExtra sub="Сверху команда объекта: кто что видит. Ниже бригады, которые работают на объекте." />
      <Hint
        id="project_teams"
        what="Здесь команды, которых отправили на этот объект."
        todo="Выберите команду и отправьте её на объект: её люди сразу увидят объект, чат и свои задачи. Составом команд управляют в разделе «Команды»."
      />
      {canAccess && (
        <>
          <h2 className="mt-2 font-head text-[18px] font-bold">Команда</h2>
          <AccessMatrix project={p.id} />
        </>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-head text-[18px] font-bold">Бригады</h2>
        {canEdit && (
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!pick) return;
              send.mutate({ project: p.id, team: Number(pick) } as never, {
                onSuccess: () => {
                  setPick("");
                  toast.success("Команда отправлена на объект");
                },
                onError: err,
              });
            }}
          >
            <select
              aria-label="Команда"
              className="min-h-10 rounded-ctl border border-field bg-field-bg px-3"
              value={pick}
              onChange={(e) => setPick(e.target.value)}
            >
              <option value="">— выберите команду —</option>
              {available.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.specialty && ` · ${c.specialty}`}
                </option>
              ))}
            </select>
            <Button type="submit" variant="primary" disabled={send.isPending}>
              <Plus size={16} /> Отправить команду на объект
            </Button>
          </form>
        )}
      </div>
      {links.map((l) => {
        const t = crews.find((c) => c.id === l.team);
        const works = plan.filter((w) => w.crew === l.team);
        const team = people.filter((m) => m.group === l.team);
        return (
          <section
            key={l.id}
            className="rounded-card border border-line bg-surface p-4 shadow-card"
          >
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-head text-[18px] font-bold">
                  {t?.name ?? `Команда №${l.team}`}
                </h2>
                {t?.specialty && <div className="text-[13px] text-muted">{t.specialty}</div>}
                <div className="mt-1.5">
                  {t?.chief ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-info-soft px-2.5 py-0.5 text-[12.5px] font-semibold text-info-ink">
                      <Star size={13} /> Ответственный: {nameOf(t.chief)}
                    </span>
                  ) : (
                    <span className="rounded-full bg-surface2 px-2.5 py-0.5 text-[12.5px] text-muted">
                      Ответственный не назначен
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Link to="/teams">
                  <Button className="min-h-8 px-2.5 text-[13px] font-semibold">
                    Состав команды
                  </Button>
                </Link>
                {canEdit && (
                  <Button
                    className="min-h-8 px-2.5 text-[13px] font-semibold"
                    onClick={() => {
                      if (confirm("Снять команду с объекта?"))
                        unsend.mutate(l.id, { onError: err });
                    }}
                  >
                    Снять с объекта
                  </Button>
                )}
              </div>
            </header>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <Stat n={works.length} label="Работ у команды" line="border-l-accent-line" />
              <Stat
                n={works.filter((w) => w.status === "accepted").length}
                label="Принято"
                line="border-l-info"
              />
              <Stat
                n={works.filter((w) => w.status === "rework").length}
                label="На исправлении"
                line="border-l-green"
              />
            </div>
            <div className="mt-3 rounded-card bg-surface2/60 p-3.5">
              <h3 className="mb-2 font-head font-bold">Люди и их задачи</h3>
              {team.map((m) => {
                const name = m.user ? nameOf(m.user) : m.name;
                const mine = m.user ? plan.filter((w) => w.assignee === m.user) : [];
                return (
                  <div
                    key={m.id}
                    className="mb-1.5 flex items-center gap-3 rounded-card border border-line bg-surface px-3 py-2"
                  >
                    <span
                      className={cn(
                        "grid size-9 flex-none place-items-center rounded-full font-bold text-white",
                        m.user ? "bg-accent-line" : "bg-[#6b7a8c]",
                      )}
                    >
                      {(name || "?").slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <strong>{name}</strong>
                      <div className="text-[12.5px] text-muted">{m.duty}</div>
                    </div>
                    {mine.length ? (
                      <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-[12.5px] font-semibold text-info-ink">
                        задач: {mine.length}
                      </span>
                    ) : (
                      <span className="rounded-full bg-surface2 px-2.5 py-0.5 text-[12.5px] text-muted">
                        задач нет
                      </span>
                    )}
                  </div>
                );
              })}
              {!team.length && <p className="text-muted">В команде пока никого нет.</p>}
              <p className="mt-2 text-[13px]">
                <Link to="../plan" className="text-accent-line hover:underline">
                  Поставить работы →
                </Link>
              </p>
            </div>
          </section>
        );
      })}
      {!links.length && (
        <Card className="py-10 text-center">
          <h3 className="font-head text-[17px] font-bold">
            На объект пока не отправлена ни одна команда
          </h3>
          <p className="mt-1.5 text-muted">
            {canEdit
              ? "Выберите команду выше и отправьте её на объект. Если команды ещё нет, создайте её в разделе «Команды»."
              : "Команды на объект ещё не назначены."}
          </p>
          {canEdit && (
            <Link to="/teams">
              <Button variant="primary" className="mt-3">
                К командам
              </Button>
            </Link>
          )}
        </Card>
      )}
    </>
  );
}
