import { useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { useEmployeeOptions } from "@/entities/employee";
import { currencies } from "@/entities/finance";
import { projectStatuses, STATUS_NEEDS_REASON, type Project } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { api, getErrorMessage } from "@/shared/api";
import {
  Button,
  Card,
  Empty,
  Field,
  FilePick,
  formPayload,
  FormCard,
  HeadCard,
  Input,
  type FormSpec,
} from "@/shared/ui";

const PASSPORT = [
  "program",
  "general_contractor",
  "design_org",
  "ppr_contractor",
  "fire_class",
  "composition",
  "floors",
  "room_heights",
  "lowcurrent_rooms",
  "climate",
];
interface EstimateRow {
  key: number;
  name: string;
  file: File | null;
}
let rowKey = 0;
const newRow = (): EstimateRow => ({ key: ++rowKey, name: "", file: null });
const MAX_MB = 50;

const sectionTitle =
  "mt-2 border-b border-line pb-1.5 font-head text-[14px] font-bold tracking-wide text-muted uppercase";

/** «Новый проект» как projects/project_form.html: объект, паспорт, сроки, деньги, файлы и сметы. */
export function NewProjectPage() {
  const canCreate = usePermission("projects.create");
  const canMoney = usePermission("finance.view");
  const people = useEmployeeOptions() ?? [];
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [kp, setKp] = useState<File | null>(null);
  const [contract, setContract] = useState<File | null>(null);
  const [rows, setRows] = useState<EstimateRow[]>(() => [newRow()]);
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  if (!canCreate)
    return (
      <Card>
        <Empty title="Нет права создавать объекты">
          Попросите руководителя выдать нужные права.
        </Empty>
      </Card>
    );

  const fields: FormSpec[] = [
    {
      name: "name",
      label: "Название проекта",
      required: true,
      section: "Объект",
      hint: "Короткое понятное название: что за объект и что на нём делаем.",
      placeholder: "Например: Офис на Ибраимова, видеонаблюдение",
    },
    { name: "address", label: "Адрес объекта" },
    {
      name: "customer",
      label: "Заказчик",
      half: true,
      placeholder: "Организация или ФИО заказчика",
    },
    { name: "site_contact", label: "Контакт на объекте", half: true, placeholder: "Имя, телефон" },
    {
      name: "pm",
      label: "Руководитель проекта",
      type: "select",
      options: people,
      ref: true,
      empty: "— выберите —",
    },
    { name: "program", label: "Программа", section: "Паспорт объекта", half: true },
    { name: "general_contractor", label: "Генеральный подрядчик", half: true },
    { name: "design_org", label: "Проектная организация", half: true },
    { name: "ppr_contractor", label: "Исполнитель работ по ППР", half: true },
    { name: "fire_class", label: "Класс функциональной пожарной опасности" },
    { name: "composition", label: "Состав объекта", type: "textarea" },
    { name: "floors", label: "Этажность здания", half: true },
    { name: "room_heights", label: "Высота помещений", half: true },
    { name: "lowcurrent_rooms", label: "Центральные помещения слаботочных систем", half: true },
    { name: "climate", label: "Климатические условия", half: true },
    {
      name: "plan_start",
      label: "План: начало",
      type: "date",
      half: true,
      section: "Сроки и статус",
    },
    { name: "plan_end", label: "План: окончание", type: "date", half: true },
    { name: "fact_start", label: "Факт: начало", type: "date", half: true },
    { name: "fact_end", label: "Факт: окончание", type: "date", half: true },
    {
      name: "status",
      label: "Статус",
      type: "select",
      options: projectStatuses,
      empty: null,
      initial: "preparation",
      half: true,
    },
    {
      name: "status_reason",
      label: "Причина статуса",
      half: true,
      hint: "Нужна для «Приостановлен» и «Архив».",
    },
    ...(canMoney
      ? ([
          {
            name: "currency",
            label: "Валюта",
            type: "select",
            options: currencies,
            empty: null,
            initial: "KGS",
            section: "Деньги",
          },
          {
            name: "estimated_price",
            label: "Примерная цена",
            type: "money",
            half: true,
            hint: "Сколько, по вашим расчётам, будет стоить проект. Можно оставить пустым.",
          },
          {
            name: "actual_price",
            label: "Фактическая цена",
            type: "money",
            half: true,
            hint: "Во сколько проект обошёлся на самом деле. Обычно заполняется в конце.",
          },
        ] as FormSpec[])
      : ([
          {
            name: "currency",
            label: "Валюта",
            type: "select",
            options: currencies,
            empty: null,
            initial: "KGS",
            section: "Деньги",
          },
        ] as FormSpec[])),
  ];

  const upload = (path: string, field: string, file: File) => {
    const form = new FormData();
    form.append(field, file);
    return api.patch(path, form);
  };

  const submit = async (values: Record<string, string | boolean>) => {
    const data = formPayload(fields, values) as Record<string, unknown>;
    if (STATUS_NEEDS_REASON.includes(String(data.status)) && !data.status_reason) {
      setError("Укажите причину статуса.");
      return false;
    }
    const big = [kp, contract, ...rows.map((r) => r.file)].find(
      (f) => f && f.size > MAX_MB * 1024 * 1024,
    );
    if (big) {
      setError(`Файл «${big.name}» больше ${MAX_MB} МБ.`);
      return false;
    }
    const passport = Object.fromEntries(PASSPORT.map((k) => [k, data[k] ?? ""]));
    const project = Object.fromEntries(Object.entries(data).filter(([k]) => !PASSPORT.includes(k)));
    setPending(true);
    setError(null);
    let created: Project;
    try {
      created = (await api.post<Project>("/projects/", project)).data;
    } catch (e) {
      setError(e);
      setPending(false);
      return false;
    }
    // Объект уже создан: остальное догружаем, ошибки показываем, но со страницы уводим.
    const id = created.id;
    const problems: string[] = [];
    const step = async (what: string, run: () => Promise<unknown>) => {
      try {
        await run();
      } catch (e) {
        problems.push(`${what}: ${getErrorMessage(e)}`);
      }
    };
    if (PASSPORT.some((k) => passport[k]))
      await step("Паспорт", async () => {
        const body = {
          ...passport,
          customer: project.customer ?? "",
          address: project.address ?? "",
          planned_start: project.plan_start ?? null,
          planned_end: project.plan_end ?? null,
        };
        const list = await api.get<{ results: { id: number }[] }>("/object-passport/", {
          params: { project: id },
        });
        const have = list.data.results?.[0];
        if (have) await api.patch(`/object-passport/${have.id}/`, body);
        else await api.post("/object-passport/", { ...body, project: id });
      });
    if (kp) await step("КП", () => upload(`/projects/${id}/`, "kp_file", kp));
    if (contract)
      await step("Договор", () => upload(`/projects/${id}/`, "contract_file", contract));
    for (const r of rows.filter((x) => x.name.trim() || x.file))
      await step(`Смета «${r.name || r.file?.name}»`, async () => {
        const est = (
          await api.post<{ id: number }>("/project-estimates/", {
            project: id,
            name: r.name.trim() || r.file?.name || "Смета",
          })
        ).data;
        if (r.file) await upload(`/project-estimates/${est.id}/`, "file", r.file);
      });
    void qc.invalidateQueries({ queryKey: ["projects"] });
    setPending(false);
    if (problems.length) toast.error(`Объект создан, но не всё сохранилось. ${problems.join(" ")}`);
    else toast.success("Объект создан");
    navigate(`/projects/${id}`);
    return true;
  };

  return (
    <div className="pop-in mx-auto max-w-4xl space-y-4">
      <HeadCard
        title="Новый проект"
        subtitle="Заполните то, что известно сейчас. Остальное можно дописать позже на странице объекта."
        actions={
          <Button size="sm" onClick={() => navigate("/projects")}>
            ← К объектам
          </Button>
        }
      />
      <FormCard
        fields={fields}
        submit="Сохранить"
        pending={pending}
        error={error}
        errorText={getErrorMessage}
        onSubmit={submit}
        extra={
          <Button type="button" onClick={() => navigate("/projects")}>
            Отмена
          </Button>
        }
      >
        <h4 className={sectionTitle}>Документы</h4>
        <div className="grid gap-3 md:grid-cols-2">
          <Field
            label="КП:"
            hint="Коммерческое предложение: документ с ценой для заказчика. Можно добавить позже."
          >
            <FilePick file={kp} onFile={setKp} />
          </Field>
          <Field label="Договор:" hint="Подписанный договор с заказчиком. Можно добавить позже.">
            <FilePick file={contract} onFile={setContract} />
          </Field>
        </div>
        <h4 className={sectionTitle}>Сметы</h4>
        <p className="text-[13px] text-muted">
          Можно добавить несколько. Название нужно как примечание (например, «Вариант 2, с НДС»).
        </p>
        <div className="space-y-2.5">
          {rows.map((r, i) => (
            <div
              key={r.key}
              className="pop-in grid items-end gap-3 rounded-card border border-line bg-surface2/50 p-3 md:grid-cols-[1fr_1.3fr_auto]"
            >
              <Field label="Название / примечание:">
                <Input
                  value={r.name}
                  placeholder={`Смета ${i + 1}`}
                  onChange={(e) =>
                    setRows((x) =>
                      x.map((y) => (y.key === r.key ? { ...y, name: e.target.value } : y)),
                    )
                  }
                />
              </Field>
              <Field label="Файл сметы:">
                <FilePick
                  file={r.file}
                  onFile={(f) =>
                    setRows((x) => x.map((y) => (y.key === r.key ? { ...y, file: f } : y)))
                  }
                />
              </Field>
              <Button
                type="button"
                variant="danger"
                aria-label="Убрать смету"
                title="Убрать смету"
                onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))}
              >
                <X size={16} />
              </Button>
            </div>
          ))}
        </div>
        <div>
          <Button type="button" size="sm" onClick={() => setRows((x) => [...x, newRow()])}>
            <Plus size={14} /> Добавить смету
          </Button>
        </div>
      </FormCard>
    </div>
  );
}
