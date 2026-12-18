import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { BarChart3, Building2, Star, X } from "lucide-react";
import {
  crewCompanyQueries,
  crewMemberQueries,
  crewQueries,
  projectTeamQueries,
  type Crew,
  type CrewCompany,
  type CrewMember,
} from "@/entities/crew";
import type { Employee } from "@/entities/employee";
import type { PlanItem } from "@/entities/plan";
import { cn } from "@/shared/lib/cn";
import type { LookupOption } from "@/shared/lib/lookup";
import { Button, ConfirmDialog, Field, Input, Modal, Select } from "@/shared/ui";
import { CrewFields } from "./CrewFields";
import { AddBox, Avatar } from "./kit";
import { crewPayload, err, pill, type CrewDraft } from "./lib";

interface Props {
  crew: Crew;
  members: CrewMember[];
  companies: CrewCompany[];
  plan: PlanItem[];
  people: Employee[];
  projects: LookupOption[];
  canEdit: boolean;
}

function Stat({ n, label, line }: { n: number; label: string; line: string }) {
  return (
    <div
      className={cn(
        "rounded-card border border-l-[3px] border-line bg-surface2/60 px-3.5 py-2.5",
        line,
      )}
    >
      <div className="font-head text-[22px] font-bold tabular-nums">{n}</div>
      <div className="text-[12.5px] text-muted">{label}</div>
    </div>
  );
}

function Tasks({ user, plan }: { user: number | null; plan: PlanItem[] }) {
  if (!user) return null;
  const mine = plan.filter((w) => w.assignee === user);
  const open = mine.filter((w) => w.status !== "accepted").length;
  const rework = mine.filter((w) => w.status === "rework").length;
  return (
    <>
      {open > 0 && <> · задач: {open}</>}
      {rework > 0 && (
        <span className={cn(pill, "ml-1.5 bg-bad-soft text-bad")}>на исправлении: {rework}</span>
      )}
    </>
  );
}

const iconBtn = "min-h-8 px-2";

/** Одна бригада как section.crew у бэкенда. */
export function CrewSection({ crew, members, companies, plan, people, projects, canEdit }: Props) {
  const nameOf = (id: number | null) => people.find((u) => u.id === id)?.full_name ?? "";
  const userOf = (id: number | null) => people.find((u) => u.id === id);
  const own = members.filter((m) => m.kind !== "external");
  const ext = members.filter((m) => m.kind === "external");
  const update = crewQueries.useUpdate();
  const removeCrew = crewQueries.useRemove();
  const addMember = crewMemberQueries.useCreate();
  const editMember = crewMemberQueries.useUpdate();
  const removeMember = crewMemberQueries.useRemove();
  const addCompany = crewCompanyQueries.useCreate();
  const removeCompany = crewCompanyQueries.useRemove();
  const send = projectTeamQueries.useCreate();

  const [edit, setEdit] = useState<CrewDraft | null>(null);
  const [confirm, setConfirm] = useState<
    null | { kind: "crew" } | { kind: "company"; c: CrewCompany }
  >(null);
  const [ownUser, setOwnUser] = useState("");
  const [ownDuty, setOwnDuty] = useState("");
  const [co, setCo] = useState({ name: "", lead_name: "", lead_phone: "" });
  const [person, setPerson] = useState({ company: "", name: "", phone: "", duty: "" });
  const [site, setSite] = useState("");

  const onSites = crew.projects ?? [];
  const inCrew = new Set(own.map((m) => m.user));
  const free = people.filter((u) => u.is_active && !inCrew.has(u.id));
  const sites = projects.filter((p) => onSites.includes(Number(p.code)));
  const unsent = projects.filter((p) => !onSites.includes(Number(p.code)));

  const create = async (data: Partial<CrewMember>, done: string) => {
    try {
      await addMember.mutateAsync({ group: crew.id, ...data } as never);
      toast.success(done);
      return true;
    } catch (e) {
      err(e);
      return false;
    }
  };

  const makeLead = async (m: CrewMember) => {
    try {
      for (const o of own)
        if (o.is_lead && o.id !== m.id)
          await editMember.mutateAsync({ id: o.id, data: { is_lead: false } });
      await editMember.mutateAsync({ id: m.id, data: { is_lead: true } });
    } catch (e) {
      err(e);
    }
  };

  return (
    <section className="rounded-card border border-line bg-surface p-4 shadow-card max-sm:p-3.5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-head text-[18px] font-bold">{crew.name}</h2>
          {crew.specialty && <div className="text-[13px] text-muted">{crew.specialty}</div>}
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {crew.chief ? (
              <span className={cn(pill, "bg-info-soft text-info-ink")}>
                <Star size={13} /> Ответственный: {nameOf(crew.chief) || `№${crew.chief}`}
              </span>
            ) : (
              <span className={cn(pill, "bg-surface2 font-normal text-muted")}>
                Ответственный не назначен
              </span>
            )}
            {onSites.map((id) => (
              <Link
                key={id}
                to={`/projects/${id}/team`}
                className={cn(pill, "bg-surface2 text-ink hover:text-accent-line")}
              >
                <Building2 size={13} />
                {sites.find((p) => Number(p.code) === id)?.label ?? `Объект №${id}`}
              </Link>
            ))}
            {!onSites.length && (
              <span className={cn(pill, "bg-surface2 font-normal text-muted")}>
                Пока ни на одном объекте
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/teams/crews/${crew.id}`}>
            <Button size="sm">
              <BarChart3 size={15} /> Объёмы и расчёты
            </Button>
          </Link>
          {canEdit && (
            <>
              <Button
                size="sm"
                onClick={() =>
                  setEdit({
                    name: crew.name,
                    specialty: crew.specialty,
                    chief: crew.chief ? String(crew.chief) : "",
                  })
                }
              >
                Изменить
              </Button>
              <Button size="sm" onClick={() => setConfirm({ kind: "crew" })}>
                Удалить
              </Button>
            </>
          )}
        </div>
      </header>

      <div className="mt-3 grid grid-cols-3 gap-2.5 max-sm:gap-2">
        <Stat n={members.length} label="Всего сотрудников" line="border-l-accent-line" />
        <Stat n={own.length} label="Наши" line="border-l-green" />
        <Stat n={ext.length} label="Из других компаний" line="border-l-info" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        {/* Наши */}
        <div className="min-w-0 rounded-card bg-surface2/60 p-3.5">
          <h3 className="mb-2 font-head font-bold">Наши сотрудники</h3>
          {own.length > 0 && !own.some((m) => m.is_lead) && (
            <p className="mb-2 rounded-ctl bg-warn-soft px-3 py-1.5 text-[13px] text-warn-ink">
              Не назначен ответственный за наших сотрудников.
            </p>
          )}
          {own.map((m) => {
            const u = userOf(m.user);
            const name = u?.full_name || m.name || (m.user ? `Сотрудник №${m.user}` : "—");
            return (
              <div
                key={m.id}
                className={cn(
                  "mb-1.5 flex items-center gap-3 rounded-card border border-line bg-surface px-3 py-2",
                  m.is_lead && "border-l-[3px] border-l-green",
                )}
              >
                <Avatar name={name} />
                <div className="min-w-0 flex-1">
                  <strong className="block truncate">{name}</strong>
                  <span className="text-[12.5px] text-muted">
                    {u?.employee_type_name ?? ""}
                    {m.duty && (
                      <>
                        {u?.employee_type_name ? " · " : ""}
                        {m.duty}
                      </>
                    )}
                    <Tasks user={m.user} plan={plan} />
                  </span>
                  {m.is_lead && (
                    <span className={cn(pill, "mt-1 bg-ok-soft text-ok")}>
                      Ответственный за наших
                    </span>
                  )}
                </div>
                {canEdit && (
                  <div className="flex gap-1">
                    {!m.is_lead && (
                      <Button
                        size="sm"
                        className={iconBtn}
                        title="Сделать ответственным"
                        aria-label="Сделать ответственным"
                        onClick={() => makeLead(m)}
                      >
                        <Star size={15} />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className={iconBtn}
                      title="Убрать из команды"
                      aria-label={`Убрать ${name}`}
                      onClick={() => removeMember.mutate(m.id, { onError: err })}
                    >
                      <X size={15} />
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
          {!own.length && <p className="text-muted">Наших сотрудников нет.</p>}
          {canEdit && (
            <AddBox
              label="+ Наш сотрудник"
              className="mt-2"
              pending={addMember.isPending}
              onSubmit={async () => {
                if (!ownUser) {
                  toast.error("Выберите сотрудника.");
                  return false;
                }
                const ok = await create(
                  { kind: "own", user: Number(ownUser), duty: ownDuty.trim() },
                  "Сотрудник добавлен в команду",
                );
                if (ok) {
                  setOwnUser("");
                  setOwnDuty("");
                }
                return ok;
              }}
            >
              <Field label="Наш сотрудник">
                <Select value={ownUser} onChange={(e) => setOwnUser(e.target.value)}>
                  <option value="">---------</option>
                  {free.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.full_name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Уточнение" hint="Необязательно: например, «прокладка кабеля».">
                <Input
                  value={ownDuty}
                  maxLength={255}
                  onChange={(e) => setOwnDuty(e.target.value)}
                />
              </Field>
            </AddBox>
          )}
        </div>

        {/* Из других компаний */}
        <div className="min-w-0 rounded-card bg-surface2/60 p-3.5">
          <h3 className="mb-2 font-head font-bold">Из других компаний</h3>
          {companies.map((c) => {
            const list = ext.filter((m) => m.company === c.id);
            return (
              <div key={c.id} className="mb-2 rounded-card border border-line bg-surface p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <strong>{c.name}</strong>
                    <div className="text-[12.5px] text-muted">
                      Отвечает:{" "}
                      {c.lead_name ? (
                        <>
                          <b className="text-ink">{c.lead_name}</b>
                          {c.lead_phone && <> · {c.lead_phone}</>}
                        </>
                      ) : (
                        crew.chief && (
                          <>
                            <b className="text-ink">{nameOf(crew.chief)}</b> (главный)
                          </>
                        )
                      )}
                    </div>
                  </div>
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className={iconBtn}
                      title="Удалить компанию"
                      aria-label={`Удалить компанию ${c.name}`}
                      onClick={() => setConfirm({ kind: "company", c })}
                    >
                      <X size={15} />
                    </Button>
                  )}
                </div>
                {list.map((m) => (
                  <div key={m.id} className="mt-2 flex items-center gap-3">
                    <Avatar name={m.name} ext />
                    <div className="min-w-0 flex-1">
                      <strong className="block truncate">{m.name}</strong>
                      <span className="text-[12.5px] text-muted">
                        {c.name}
                        {m.duty && <> · {m.duty}</>}
                        {m.phone && <> · {m.phone}</>}
                        <Tasks user={m.user} plan={plan} />
                      </span>
                    </div>
                    {canEdit && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className={iconBtn}
                        title="Убрать"
                        aria-label={`Убрать ${m.name}`}
                        onClick={() => removeMember.mutate(m.id, { onError: err })}
                      >
                        <X size={15} />
                      </Button>
                    )}
                  </div>
                ))}
                {!list.length && <p className="mt-1.5 text-[13px] text-muted">Людей пока нет.</p>}
              </div>
            );
          })}
          {!companies.length && <p className="text-muted">Сторонних компаний нет.</p>}
          {canEdit && (
            <div className="mt-2 flex flex-wrap gap-2">
              <AddBox
                label="+ Компания"
                pending={addCompany.isPending}
                onSubmit={async () => {
                  try {
                    await addCompany.mutateAsync({
                      group: crew.id,
                      name: co.name.trim(),
                      lead_name: co.lead_name.trim(),
                      lead_phone: co.lead_phone.trim(),
                    });
                    setCo({ name: "", lead_name: "", lead_phone: "" });
                    toast.success("Компания добавлена");
                    return true;
                  } catch (e) {
                    err(e);
                    return false;
                  }
                }}
              >
                <Field label="Компания">
                  <Input
                    required
                    maxLength={255}
                    value={co.name}
                    onChange={(e) => setCo({ ...co, name: e.target.value })}
                  />
                </Field>
                <Field label="Ответственный за компанию">
                  <Input
                    maxLength={255}
                    value={co.lead_name}
                    onChange={(e) => setCo({ ...co, lead_name: e.target.value })}
                  />
                </Field>
                <Field label="Телефон ответственного">
                  <Input
                    type="tel"
                    maxLength={40}
                    value={co.lead_phone}
                    onChange={(e) => setCo({ ...co, lead_phone: e.target.value })}
                  />
                </Field>
              </AddBox>
              {companies.length > 0 && (
                <AddBox
                  label="+ Человек из компании"
                  pending={addMember.isPending}
                  onSubmit={async () => {
                    if (!person.company) {
                      toast.error("Выберите компанию.");
                      return false;
                    }
                    const ok = await create(
                      {
                        kind: "external",
                        company: Number(person.company),
                        name: person.name.trim(),
                        phone: person.phone.trim(),
                        duty: person.duty.trim(),
                      },
                      "Человек добавлен в команду",
                    );
                    if (ok) setPerson({ company: "", name: "", phone: "", duty: "" });
                    return ok;
                  }}
                >
                  <Field label="Компания">
                    <Select
                      value={person.company}
                      onChange={(e) => setPerson({ ...person, company: e.target.value })}
                    >
                      <option value="">---------</option>
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Имя">
                    <Input
                      required
                      maxLength={255}
                      value={person.name}
                      onChange={(e) => setPerson({ ...person, name: e.target.value })}
                    />
                  </Field>
                  <Field label="Телефон">
                    <Input
                      type="tel"
                      maxLength={40}
                      value={person.phone}
                      onChange={(e) => setPerson({ ...person, phone: e.target.value })}
                    />
                  </Field>
                  <Field label="Уточнение" hint="Необязательно: например, «прокладка кабеля».">
                    <Input
                      maxLength={255}
                      value={person.duty}
                      onChange={(e) => setPerson({ ...person, duty: e.target.value })}
                    />
                  </Field>
                </AddBox>
              )}
            </div>
          )}
        </div>
      </div>

      {canEdit && (
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!site) return toast.error("Выберите объект.");
            send.mutate({ project: Number(site), team: crew.id } as never, {
              onSuccess: () => {
                setSite("");
                toast.success("Команда отправлена на объект");
              },
              onError: err,
            });
          }}
        >
          <Select
            aria-label="Объект"
            className="w-auto min-w-0 flex-1 sm:max-w-xs"
            value={site}
            onChange={(e) => setSite(e.target.value)}
          >
            <option value="">---------</option>
            {unsent.map((p) => (
              <option key={p.code} value={p.code}>
                {p.label}
              </option>
            ))}
          </Select>
          <Button
            type="submit"
            size="sm"
            variant="primary"
            className="min-h-10"
            disabled={send.isPending}
          >
            <Building2 size={15} /> Отправить на объект
          </Button>
        </form>
      )}

      <Modal
        open={!!edit}
        onOpenChange={(o) => !o && setEdit(null)}
        title={`Команда «${crew.name}»`}
        footer={
          <>
            <Button onClick={() => setEdit(null)}>Отмена</Button>
            <Button
              type="submit"
              form={`crew-edit-${crew.id}`}
              variant="primary"
              disabled={update.isPending}
            >
              Сохранить
            </Button>
          </>
        }
      >
        {edit && (
          <form
            id={`crew-edit-${crew.id}`}
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              update.mutate(
                { id: crew.id, data: crewPayload(edit) },
                {
                  onSuccess: () => {
                    setEdit(null);
                    toast.success("Команда сохранена");
                  },
                  onError: err,
                },
              );
            }}
          >
            <CrewFields value={edit} onChange={setEdit} />
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm?.kind === "company" ? "Удалить компанию" : "Удалить команду"}
        confirmLabel="Удалить"
        danger
        pending={removeCrew.isPending || removeCompany.isPending}
        onConfirm={() => {
          const done = { onSuccess: () => setConfirm(null), onError: err };
          if (confirm?.kind === "company") removeCompany.mutate(confirm.c.id, done);
          else removeCrew.mutate(crew.id, done);
        }}
      >
        {confirm?.kind === "company"
          ? "Удалить компанию и её людей?"
          : "Удалить команду со всем составом?"}
      </ConfirmDialog>
    </section>
  );
}
