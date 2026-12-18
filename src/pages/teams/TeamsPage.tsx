import { useState } from "react";
import { toast } from "sonner";
import { HardHat } from "lucide-react";
import { crewCompanyQueries, crewMemberQueries, crewQueries } from "@/entities/crew";
import { useEmployeeDirectory } from "@/entities/employee";
import { planItemQueries } from "@/entities/plan";
import { useProjectOptions } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, BkTable, Card, HeadCard, Hint, Input, Td } from "@/shared/ui";
import { CrewFields } from "./ui/CrewFields";
import { CrewSection } from "./ui/CrewSection";
import { Avatar } from "./ui/kit";
import { useAddBoxes } from "./ui/useAddBoxes";
import { crewPayload, emptyCrew, err, pill } from "./ui/lib";

/** «Команда и бригады» одной страницей, как teams/list.html у бэкенда. */
export function TeamsPage() {
  const canEdit = usePermission("crews.edit");
  const { list: people } = useEmployeeDirectory();
  const crewsQ = crewQueries.useList({ ...LOOKUP_PAGE, ordering: "name" });
  const members = crewMemberQueries.useList(LOOKUP_PAGE).data?.results ?? [];
  const companies =
    crewCompanyQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }).data?.results ?? [];
  const plan = planItemQueries.useList(LOOKUP_PAGE).data?.results ?? [];
  const projects = useProjectOptions() ?? [];
  const create = crewQueries.useCreate();
  const [draft, setDraft] = useState(emptyCrew);
  const [q, setQ] = useState("");
  const crews = crewsQ.data?.results ?? [];

  // «Команда» — наши сотрудники, которые состоят хотя бы в одной бригаде.
  const staff = people
    .filter((u) => members.some((m) => m.user === u.id && m.kind !== "external"))
    .map((u) => ({
      u,
      post: [u.employee_type_name, (u.job_titles ?? []).join(", ")].filter(Boolean).join(" · "),
      brigades: crews
        .filter((c) => members.some((m) => m.group === c.id && m.user === u.id))
        .map((c) => c.name),
    }));
  const needle = q.trim().toLowerCase();
  const shown = needle
    ? staff.filter((s) => `${s.u.full_name} ${s.post}`.toLowerCase().includes(needle))
    : staff;

  const crewBox = useAddBoxes([
    {
      key: "crew",
      label: "+ Новая команда",
      primary: true,
      submit: "Создать",
      pending: create.isPending,
      onSubmit: async () => {
        try {
          await create.mutateAsync(crewPayload(draft));
          setDraft(emptyCrew);
          toast.success("Команда создана");
          return true;
        } catch (e) {
          err(e);
          return false;
        }
      },
      content: (
        <>
          <CrewFields value={draft} onChange={setDraft} />
        </>
      ),
    },
  ]);

  return (
    <div className="space-y-4">
      <HeadCard
        title="Команда и бригады"
        subtitle="Постоянные составы: кто в команде, чем занимается и кто за неё отвечает. Готовую команду отправляют на объект."
        actions={canEdit && crewBox.buttons}
        below={canEdit && crewBox.panel}
      />
      <Hint
        id="teams"
        what="Команда: люди, которые работают вместе, например «Видеонаблюдение» или «Пусконаладка»."
        todo="Создайте команду, добавьте людей и ответственного. Потом на странице объекта выберите команду и отправьте её на объект. Работы ставятся всей команде или каждому человеку отдельно."
      />

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-head text-[18px] font-bold">
            Команда <span className="text-[13px] font-normal text-muted">· {staff.length}</span>
          </h2>
          <Input
            type="search"
            className="sm:max-w-[260px]"
            placeholder="Поиск по имени или должности"
            aria-label="Поиск по имени или должности"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <BkTable
          head={["Сотрудник", "Должность", "Бригады", "Телефон"]}
          hasRows={shown.length > 0}
          plainEmpty
          empty={
            staff.length
              ? "Никого не найдено."
              : "В команде пока никого. Добавьте наших сотрудников в бригады ниже."
          }
        >
          {shown.map(({ u, post, brigades }) => (
            <tr key={u.id}>
              <Td>
                <span className="inline-flex items-center gap-2">
                  <Avatar name={u.full_name} />
                  <strong>{u.full_name}</strong>
                </span>
              </Td>
              <Td>{post || <span className="text-muted">—</span>}</Td>
              <Td>
                <span className="inline-flex flex-wrap gap-1">
                  {brigades.map((b) => (
                    <span key={b} className={`${pill} bg-surface2 text-ink`}>
                      {b}
                    </span>
                  ))}
                </span>
              </Td>
              <Td>{u.phone || "—"}</Td>
            </tr>
          ))}
        </BkTable>
      </Card>

      <h2 className="mt-6 font-head text-[20px] font-bold">Бригады</h2>
      {crewsQ.error && <Alert>{getErrorMessage(crewsQ.error)}</Alert>}
      {crewsQ.isLoading && <Card className="h-40 animate-pulse" />}
      {crews.map((c) => (
        <CrewSection
          key={c.id}
          crew={c}
          members={members.filter((m) => m.group === c.id)}
          companies={companies.filter((x) => x.group === c.id)}
          plan={plan}
          people={people}
          projects={projects}
          canEdit={canEdit}
        />
      ))}
      {crewsQ.isSuccess && !crews.length && (
        <Card className="py-10 text-center">
          <HardHat size={34} className="mx-auto text-muted" />
          <h3 className="mt-2 font-head text-[17px] font-bold">Команд пока нет</h3>
          <p className="mt-1.5 text-muted">
            {canEdit ? "Нажмите «+ Новая команда» и добавьте людей." : "Команды ещё не созданы."}
          </p>
        </Card>
      )}
    </div>
  );
}
