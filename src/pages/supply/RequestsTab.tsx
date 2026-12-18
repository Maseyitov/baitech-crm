import { useState } from "react";
import { Ban, RotateCcw, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { useEmployeeOptions } from "@/entities/employee";
import { currencies } from "@/entities/finance";
import { productQueries, useProductOptions } from "@/entities/product";
import { ProjectLink, useProjectOptions } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { fundingKinds, supplyRequestQueries, useRequestToggle } from "@/entities/supply";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { formatQty } from "@/shared/lib/qty";
import {
  Alert,
  BkTable,
  Button,
  Card,
  ConfirmDialog,
  formPayload,
  FormCard,
  Td,
  type FormSpec,
} from "@/shared/ui";
import { useSupplyData, useSupplyFilters } from "./data";
import type { ReqRow } from "./lib";
import { FilterBar, StatusPill, SupplyShell } from "./ui/kit";
import { fmtDate } from "./format";
import { Sub } from "./ui/Sub";

const err = (e: unknown) => toast.error(getErrorMessage(e));
const text = ({ r }: ReqRow) => [r.title, r.model_name, r.supplier, r.system, r.area, r.comment];

function RequestForm({ close }: { close: () => void }) {
  const create = supplyRequestQueries.useCreate();
  const canPrice = usePermission("finance.view");
  const projects = useProjectOptions() ?? [];
  const products = useProductOptions() ?? [];
  const people = useEmployeeOptions() ?? [];
  const catalog = productQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }).data?.results;
  const fields: FormSpec[] = [
    {
      name: "project",
      label: "Объект",
      type: "select",
      options: projects,
      required: true,
      ref: true,
    },
    { name: "product", label: "Товар из каталога", type: "select", options: products, ref: true },
    { name: "title", label: "Наименование (если товара нет в каталоге)" },
    { name: "model_name", label: "Модель" },
    { name: "quantity", label: "Количество", type: "number", required: true },
    { name: "unit", label: "Единица (пусто — как в каталоге)" },
    { name: "planned_date", label: "Плановая дата", type: "date" },
    { name: "system", label: "Система" },
    { name: "area", label: "Зона / этаж" },
    { name: "supplier", label: "Поставщик" },
    ...(canPrice
      ? ([
          { name: "price", label: "Цена за единицу", type: "money" },
          {
            name: "currency",
            label: "Валюта",
            type: "select",
            options: currencies,
            empty: null,
            initial: "KGS",
          },
        ] as FormSpec[])
      : []),
    {
      name: "funding",
      label: "Финансирование",
      type: "select",
      options: fundingKinds,
      empty: null,
      initial: "company",
    },
    { name: "responsible", label: "Ответственный", type: "select", options: people, ref: true },
    { name: "comment", label: "Комментарий", type: "textarea" },
  ];
  const [error, setError] = useState<unknown>(null);
  return (
    <FormCard
      variant="box"
      fields={fields}
      submit="Добавить заявку"
      pending={create.isPending}
      error={error}
      errorText={getErrorMessage}
      onSubmit={async (v) => {
        const data = formPayload(fields, v) as Record<string, unknown>;
        const prod = catalog?.find((p) => p.id === data.product);
        if (!data.title && prod) data.title = prod.name;
        if (!data.title) {
          setError("Выберите товар из каталога или впишите наименование.");
          return false;
        }
        if (prod && !data.model_name) data.model_name = prod.model_name;
        if (!data.unit) data.unit = prod?.unit || "шт";
        try {
          await create.mutateAsync(data);
          toast.success("Заявка добавлена");
          setError(null);
          close();
          return true;
        } catch (e) {
          setError(e);
          return false;
        }
      }}
    />
  );
}

export function RequestsTab() {
  const canCreate = usePermission("supply.create");
  const canEdit = usePermission("supply.edit");
  const { rows, loading, error } = useSupplyData();
  const f = useSupplyFilters();
  const toggle = useRequestToggle();
  const remove = supplyRequestQueries.useRemove();
  const [del, setDel] = useState<ReqRow | null>(null);
  const shown = rows.filter((r) => f.passes(r, text(r)));
  const act = (id: number, action: "approve" | "cancel", ok: string) =>
    toggle.mutate({ id, action }, { onSuccess: () => toast.success(ok), onError: err });

  return (
    <SupplyShell
      add={
        canCreate
          ? { label: "+ Добавить", form: (close) => <RequestForm close={close} /> }
          : undefined
      }
      hint={{
        id: "supply_requests",
        what: "Заявка: что нужно привезти на объект и сколько.",
        todo: "Добавьте заявку. После согласования по ней оформляют закупку, затем поставку и приёмку.",
      }}
    >
      <Card>
        <FilterBar f={f} rows={rows} text={text} />
        {!!error && <Alert>{getErrorMessage(error)}</Alert>}
        <BkTable
          head={[
            "Позиция",
            "Объект / система",
            "Заявлено",
            "Заказано / отгружено / принято",
            "Не хватает",
            "Плановая дата",
            "Статус",
            ...(canEdit ? [""] : []),
          ]}
          right={[2, 4]}
          hasRows={shown.length > 0}
          empty={loading ? "Загрузка…" : "Заявок не найдено"}
          emptySub={!loading && "Добавьте заявку на материал или измените фильтры."}
        >
          {shown.map((row) => {
            const { r } = row;
            const used = row.purchases.length + row.deliveries.length > 0;
            return (
              <tr key={r.id} className="pop-in">
                <Td className="min-w-[170px]">
                  <b>{r.title}</b>
                  <Sub>{r.model_name}</Sub>
                  {r.replaced_model && (
                    <Sub>
                      Замена: {r.replaced_model} — {r.replace_basis}
                    </Sub>
                  )}
                  <Sub>{r.supplier}</Sub>
                </Td>
                <Td>
                  <ProjectLink id={r.project} />
                  <Sub>{[r.system, r.area].filter(Boolean).join(" ")}</Sub>
                </Td>
                <Td right>
                  <span className="whitespace-nowrap">{formatQty(r.quantity, r.unit)}</span>
                  {r.approved_qty != null && String(r.approved_qty) !== String(r.quantity) && (
                    <Sub>согл. {formatQty(r.approved_qty)}</Sub>
                  )}
                </Td>
                <Td className="tabular-nums">
                  {formatQty(row.ordered)} / {formatQty(row.shipped)} / {formatQty(row.received)}
                </Td>
                <Td right>
                  {row.missing !== "0" && !row.missing.startsWith("0.000") ? (
                    <b className="whitespace-nowrap text-bad">{formatQty(row.missing, r.unit)}</b>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </Td>
                <Td className="text-[13px] whitespace-nowrap">{fmtDate(r.planned_date)}</Td>
                <Td>
                  <StatusPill status={row.status} />
                </Td>
                {canEdit && (
                  <Td>
                    <div className="flex justify-end gap-1.5 max-sm:justify-start">
                      {r.approved ? (
                        <Button
                          size="sm"
                          title="Снять согласование"
                          aria-label="Снять согласование"
                          onClick={() => act(r.id, "approve", "Согласование снято")}
                        >
                          <Undo2 size={14} />
                        </Button>
                      ) : (
                        !r.cancelled && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => act(r.id, "approve", "Заявка согласована")}
                          >
                            Согласовать
                          </Button>
                        )
                      )}
                      <Button
                        size="sm"
                        title={r.cancelled ? "Вернуть" : "Отменить"}
                        aria-label={r.cancelled ? "Вернуть" : "Отменить"}
                        onClick={() =>
                          act(r.id, "cancel", r.cancelled ? "Заявка возвращена" : "Заявка отменена")
                        }
                      >
                        {r.cancelled ? <RotateCcw size={14} /> : <Ban size={14} />}
                      </Button>
                      {!used && (
                        <Button
                          size="sm"
                          title="Удалить"
                          aria-label="Удалить"
                          onClick={() => setDel(row)}
                        >
                          <X size={14} />
                        </Button>
                      )}
                    </div>
                  </Td>
                )}
              </tr>
            );
          })}
        </BkTable>
      </Card>
      <ConfirmDialog
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Удалить заявку?"
        confirmLabel="Удалить"
        danger
        pending={remove.isPending}
        onConfirm={() =>
          del &&
          remove.mutate(del.r.id, {
            onSuccess: () => {
              toast.success("Заявка удалена");
              setDel(null);
            },
            onError: err,
          })
        }
      >
        «{del?.r.title}» будет удалена без возможности восстановления.
      </ConfirmDialog>
    </SupplyShell>
  );
}
