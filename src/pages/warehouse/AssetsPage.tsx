import { useRef, useState } from "react";
import { useSearchParams } from "react-router";
import dayjs from "dayjs";
import { toast } from "sonner";
import { useProjectOptions } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { assetKinds, assetQueries, assetStatuses, tripQueries, type Asset } from "@/entities/stock";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import {
  BkTable,
  Button,
  Card,
  FormCard,
  formPayload,
  HeadCard,
  Input,
  Select,
  Td,
  type FormSpec,
} from "@/shared/ui";
import { ChipRow, TopAdd } from "./ui/kit";

type Kind = "tool" | "machine" | "vehicle";
const KINDS: [Kind, string][] = [
  ["tool", "Инструмент"],
  ["machine", "Техника"],
  ["vehicle", "Автомобили"],
];
const kindLabel = (k: Kind) => assetKinds.find((x) => x.code === k)?.label ?? "";
const err = (e: unknown) => toast.error(getErrorMessage(e));

/** Статус прямо в строке: список, «Кому выдан» и OK — как у бэкенда. */
function StatusCell({ a }: { a: Asset }) {
  const update = assetQueries.useUpdate();
  const [status, setStatus] = useState(a.status);
  const [holder, setHolder] = useState(a.holder ?? "");
  return (
    <form
      className="flex flex-wrap items-center gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        update.mutate(
          { id: a.id, data: { status, holder: holder.trim() } },
          { onSuccess: () => toast.success("Сохранено"), onError: err },
        );
      }}
    >
      <Select
        aria-label="Статус"
        className="min-h-8 w-auto py-1 text-[14px]"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        {assetStatuses.map((s) => (
          <option key={s.code} value={s.code}>
            {s.label}
          </option>
        ))}
      </Select>
      <Input
        aria-label="Кому выдан"
        placeholder="Кому выдан"
        className="min-h-8 w-36 py-1 text-[14px]"
        value={holder}
        onChange={(e) => setHolder(e.target.value)}
      />
      <Button type="submit" size="sm" disabled={update.isPending}>
        OK
      </Button>
    </form>
  );
}

/** «Техника и инструмент» как stock/assets.html у бэкенда: одна страница на три вида. */
export function AssetsPage() {
  const [sp, setSp] = useSearchParams();
  const kind = (KINDS.some(([k]) => k === sp.get("kind")) ? sp.get("kind") : "tool") as Kind;
  const canEdit = usePermission("supply.edit");
  const projects = useProjectOptions() ?? [];
  const list = assetQueries.useList({ ...LOOKUP_PAGE, kind, ordering: "name" });
  const assets = (list.data?.results ?? []).filter((a) => a.kind === kind);
  const vehicles =
    assetQueries.useList({ ...LOOKUP_PAGE, kind: "vehicle", ordering: "name" }).data?.results ?? [];
  const trips = tripQueries.useList(
    { ...LOOKUP_PAGE, ordering: "-date" },
    { enabled: kind === "vehicle" },
  ).data?.results;
  const create = assetQueries.useCreate();
  const addTrip = tripQueries.useCreate();
  const form = useRef<HTMLFormElement>(null);
  const projectName = (id: number | null) => projects.find((p) => p.code === String(id))?.label;
  const vehicleName = (id: number | null) => {
    const v = vehicles.find((x) => x.id === id);
    return v ? (v.code ? `${v.name} (${v.code})` : v.name) : "—";
  };

  const assetFields: FormSpec[] = [
    { name: "name", label: "Название / модель", required: true },
    { name: "code", label: "Инв. номер / госномер" },
    { name: "serial", label: "Серийный номер" },
    {
      name: "status",
      label: "Статус",
      type: "select",
      empty: null,
      initial: "free",
      options: assetStatuses,
    },
    { name: "holder", label: "У кого" },
    { name: "project", label: "Объект", type: "select", ref: true, options: projects },
    { name: "issued_on", label: "Дата выдачи", type: "date" },
    { name: "return_on", label: "Дата возврата", type: "date" },
    { name: "service_note", label: "Обслуживание" },
    { name: "owner", label: "Собственник / арендодатель" },
    { name: "specs", label: "Характеристики" },
    { name: "busy_from", label: "Занята с", type: "date" },
    { name: "busy_to", label: "Занята по", type: "date" },
    { name: "docs", label: "Документы" },
    { name: "note", label: "Примечание" },
  ];
  const tripFields: FormSpec[] = [
    { name: "number", label: "Номер рейса" },
    {
      name: "vehicle",
      label: "Автомобиль",
      type: "select",
      ref: true,
      required: true,
      options: vehicles.map((v) => ({ code: String(v.id), label: vehicleName(v.id) })),
    },
    {
      name: "date",
      label: "Дата",
      type: "date",
      required: true,
      initial: dayjs().format("YYYY-MM-DD"),
    },
    { name: "project", label: "Объект", type: "select", ref: true, options: projects },
    { name: "driver", label: "Водитель" },
    { name: "purpose", label: "Цель рейса" },
    { name: "route", label: "Маршрут" },
    { name: "cargo", label: "Груз" },
    { name: "waybills", label: "Накладные" },
    { name: "depart_plan", label: "Выезд (план)", type: "datetime" },
    { name: "return_plan", label: "Возврат (план)", type: "datetime" },
    { name: "depart_fact", label: "Выезд (факт)", type: "datetime" },
    { name: "return_fact", label: "Возврат (факт)", type: "datetime" },
    { name: "km_start", label: "Одометр: начало", type: "number" },
    { name: "km_end", label: "Одометр: конец", type: "number" },
    { name: "fuel", label: "Расход топлива, л", type: "number" },
  ];

  return (
    <div className="space-y-4">
      {canEdit && <TopAdd target={form} />}
      <HeadCard title="Техника и инструмент" />
      <ChipRow items={KINDS} value={kind} onChange={(k) => setSp({ kind: k }, { replace: true })} />

      <Card>
        <h2 className="mb-3 font-head text-[18px] font-bold">{kindLabel(kind)}</h2>
        <BkTable
          head={["Название", "Номер", "Статус", "У кого / где"]}
          hasRows={assets.length > 0}
          empty={list.isLoading ? "Загрузка…" : "Пока ничего нет"}
        >
          {assets.map((a) => (
            <tr key={a.id} className="pop-in">
              <Td>
                <strong>{a.name}</strong>
              </Td>
              <Td>{a.code || "—"}</Td>
              <Td>
                {canEdit ? (
                  <StatusCell key={`${a.status}-${a.holder}`} a={a} />
                ) : (
                  (assetStatuses.find((s) => s.code === a.status)?.label ?? a.status)
                )}
              </Td>
              <Td>
                {a.holder || "—"}
                {a.project && <> · {projectName(a.project) ?? `Объект №${a.project}`}</>}
              </Td>
            </tr>
          ))}
        </BkTable>
      </Card>

      {canEdit && (
        <FormCard
          key={kind}
          ref={form}
          title="Добавить"
          submit="Добавить"
          fields={assetFields}
          pending={create.isPending}
          error={create.error}
          errorText={getErrorMessage}
          onSubmit={async (v) => {
            try {
              await create.mutateAsync({ kind, ...formPayload(assetFields, v) } as never);
              toast.success("Добавлено");
              return true;
            } catch {
              return false;
            }
          }}
        />
      )}

      {kind === "vehicle" && (
        <>
          <Card>
            <h2 className="mb-3 font-head text-[18px] font-bold">Рейсы</h2>
            <BkTable
              head={["Дата", "Автомобиль", "Водитель", "Цель", "Км"]}
              right={[4]}
              hasRows={!!trips?.length}
              empty="Рейсов нет"
              plainEmpty
            >
              {trips?.map((t) => (
                <tr key={t.id} className="pop-in">
                  <Td>{dayjs(t.date).format("DD.MM.YYYY")}</Td>
                  <Td>{vehicleName(t.vehicle)}</Td>
                  <Td>{t.driver || "—"}</Td>
                  <Td>
                    {t.purpose || "—"}
                    {t.project && <> · {projectName(t.project) ?? `Объект №${t.project}`}</>}
                  </Td>
                  <Td right className="tabular-nums">
                    {t.km_start != null && t.km_end != null ? t.km_end - t.km_start : "—"}
                  </Td>
                </tr>
              ))}
            </BkTable>
          </Card>
          {canEdit && (
            <FormCard
              title="Новый рейс"
              submit="Записать рейс"
              fields={tripFields}
              pending={addTrip.isPending}
              error={addTrip.error}
              errorText={getErrorMessage}
              onSubmit={async (v) => {
                try {
                  await addTrip.mutateAsync(formPayload(tripFields, v) as never);
                  toast.success("Рейс записан");
                  return true;
                } catch {
                  return false;
                }
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
