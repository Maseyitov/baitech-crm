import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import dayjs from "dayjs";
import { UserName, useEmployeeOptions } from "@/entities/employee";
import {
  actForms,
  actQueries,
  actStatuses,
  expenseCategories,
  expenseKinds,
  expenseQueries,
  payKitQueries,
  payKitStatuses,
  paymentKinds,
  paymentQueries,
  rewardBases,
  rewardKinds,
  rewardQueries,
  rewardStatuses,
} from "@/entities/finance";
import { projectQueries } from "@/entities/project";
import { usePermission } from "@/entities/session";
import {
  contractQueries,
  contractStatuses,
  estimateCategories,
  estimateLineQueries,
  useClientOptions,
} from "@/entities/sales";
import { getErrorMessage, api } from "@/shared/api";
import { lookupLabel } from "@/shared/lib/lookup";
import { Alert, Badge, BkTable, Button, Card, Modal, Td } from "@/shared/ui";
import { BkList, InlineSelect, RecordCreateButton } from "@/widgets/dictionary";
import { EstimateTotals, FinanceTotals } from "@/pages/projects";
import { useProject, useProjectScope } from "@/pages/projects/model/context";
import { AddTop, HeaderExtra, Hint } from "@/pages/projects/ui/bk";
import { ChatThread } from "@/pages/chats";
import { supplyConfig } from "@/pages/supply/configs";
import { SupplyDetails } from "@/pages/supply/ui/SupplyDetails";
import { stockMoveQueries, useStockBalance, warehouseQueries } from "@/entities/stock";
import { supplyItemQueries, supplyQueries, type Supply } from "@/entities/supply";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { contractConfig, estimateConfig } from "@/pages/sales/configs";
import {
  actConfig,
  expenseConfig,
  payKitConfig,
  paymentConfig,
  rewardConfig,
} from "@/pages/finance/configs";

type Opt = { code: string; label: string };
const label = (o: Opt[], v: string) => o.find((x) => x.code === v)?.label ?? v;
const d = (v: string | null | undefined) => (v ? dayjs(v).format("DD.MM.YYYY") : "—");
const q = (v: string | number | null | undefined) =>
  v == null || v === "" ? "—" : Number(v).toLocaleString("ru-RU", { maximumFractionDigits: 2 });

/** «Договоры»: договоры объекта, как на бэкенде. */
export function ContractsBoard() {
  const fixed = useProjectScope();
  const clients = useClientOptions();
  const money = usePermission("fin.budget");
  return (
    <BkList
      title="Договоры объекта"
      config={contractConfig}
      queries={contractQueries}
      fixed={fixed}
      empty="Договоров по объекту нет"
      cols={[
        {
          header: "Договор",
          cell: (c) => (
            <>
              <strong>{c.number || "—"}</strong>
              <div className="text-[13px] text-muted">{c.signed_on ? d(c.signed_on) : ""}</div>
            </>
          ),
        },
        { header: "Клиент", cell: (c) => lookupLabel(clients, c.client) || "—" },
        ...(money
          ? [
              { header: "Сумма", right: true, cell: (c: { amount?: string }) => q(c.amount) },
              {
                header: "Удержание",
                right: true,
                cell: (c: { amount?: string; retention_pct?: string }) =>
                  `${q(c.retention_pct ?? 0)}% · ${q(
                    (Number(c.amount ?? 0) * Number(c.retention_pct ?? 0)) / 100,
                  )}`,
              },
            ]
          : []),
        {
          header: "Статус",
          cell: (c) => (
            <Badge tone={c.status === "signed" ? "ok" : "info"}>
              {label(contractStatuses, c.status)}
            </Badge>
          ),
        },
      ]}
    />
  );
}

/** «Смета»: итоги, базовый план, доп. работы и форма «Добавить строку». */
export function EstimateBoard() {
  const p = useProject();
  const fixed = useProjectScope();
  const money = usePermission("fin.budget");
  const canEdit = usePermission(estimateConfig.editPerm ?? "");
  const update = projectQueries.useUpdate();
  const { data: contracts } = contractQueries.useList({ project: p.id, page_size: 1 });
  const hasContract = (contracts?.count ?? 0) > 0;
  const table = (extra: boolean) => (
    <BkList
      key={String(extra)}
      title={extra ? "Дополнительные работы" : "Базовый план"}
      config={estimateConfig}
      queries={estimateLineQueries}
      fixed={fixed}
      filter={(l) => l.is_extra === extra}
      plainEmpty
      hideEmpty={extra}
      empty="Строк нет"
      cols={[
        {
          header: "Категория",
          cell: (l) => <span className="text-[13px]">{label(estimateCategories, l.category)}</span>,
        },
        { header: "Наименование", cell: (l) => l.name },
        { header: "Ед.", cell: (l) => l.unit },
        { header: "Кол-во", right: true, cell: (l) => q(l.qty) },
        ...(money
          ? [
              { header: "Цена", right: true, cell: (l: { sale?: string }) => q(l.sale) },
              {
                header: "Сумма",
                right: true,
                cell: (l: { sale?: string; qty: string }) => q(Number(l.sale ?? 0) * Number(l.qty)),
              },
              {
                header: "Себестоимость",
                right: true,
                cell: (l: { cost?: string; qty: string }) => q(Number(l.cost ?? 0) * Number(l.qty)),
              },
            ]
          : []),
      ]}
      form={
        extra
          ? {
              id: "estimate-new",
              title: p.base_locked ? "Добавить доп. работу" : "Добавить строку",
              only: [
                "category",
                "system",
                "area",
                "name",
                "model_name",
                "unit",
                "qty",
                "sale",
                "cost",
                "source",
              ],
              labels: {
                system: "Инженерная система",
                area: "Участок",
                unit: "Ед.",
                qty: "Кол-во",
                sale: "Цена для заказчика",
                cost: "Плановая себестоимость",
              },
              values: { category: "other", unit: "шт", qty: "1", sale: "0", cost: "0" },
              actions:
                !p.base_locked && canEdit ? (
                  <Button
                    disabled={update.isPending}
                    onClick={() =>
                      update.mutate({ id: p.id, data: { base_locked: true } } as never, {
                        onSuccess: () => toast.success("Базовый план зафиксирован"),
                        onError: (e) => toast.error(getErrorMessage(e)),
                      })
                    }
                  >
                    Зафиксировать базовый план
                  </Button>
                ) : undefined,
              after:
                !p.base_locked && !hasContract ? (
                  <p className="mt-3 text-[13px] text-muted">
                    Зафиксировать можно после подписания договора.
                  </p>
                ) : undefined,
            }
          : undefined
      }
    />
  );
  return (
    <>
      {canEdit && <AddTop target="estimate-new" />}
      <EstimateTotals />
      {table(false)}
      {table(true)}
    </>
  );
}

/** Кнопка CSV справа от заголовка таблицы финансов. */
function Csv({ path }: { path: string }) {
  const p = useProject();
  if (!usePermission("fin.export")) return null;
  return (
    <Button
      className="min-h-8 px-2.5 text-[13px]"
      onClick={() =>
        api
          .get(path, { params: { project: p.id, format: "csv" }, responseType: "blob" })
          .then((r) => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(r.data as Blob);
            a.download = `${path.replaceAll("/", "")}-${p.id}.csv`;
            a.click();
          })
          .catch((e) => toast.error(getErrorMessage(e)))
      }
    >
      CSV
    </Button>
  );
}

const yes = (v: boolean) => (v ? "✓" : "✗");

/** Акты объекта (вкладка «Акты» и блок в «Финансах»). */
export function ActsBoard() {
  const fixed = useProjectScope();
  const canEdit = usePermission(actConfig.editPerm ?? "");
  return (
    <BkList
      title="Акты"
      head={<Csv path="/acts/" />}
      config={actConfig}
      queries={actQueries}
      fixed={fixed}
      plainEmpty
      empty="Актов нет"
      cols={[
        { header: "Номер", cell: (a) => a.number || "—" },
        { header: "Дата акта", cell: (a) => d(a.acted_on) },
        {
          header: "Статус",
          cell: (a) => (
            <InlineSelect
              queries={actQueries}
              item={a}
              field="status"
              options={actStatuses}
              disabled={!canEdit}
            />
          ),
        },
        { header: "Форма", cell: (a) => label(actForms, a.form) },
        {
          header: "Основание приёмки",
          cell: (a) => <span className="text-[13px]">{a.accept_source || "—"}</span>,
        },
        { header: "Сумма", right: true, cell: (a) => q(a.amount) },
      ]}
      form={{ id: "act-new", title: "Новый акт" }}
    />
  );
}

/** Вознаграждения объекта. */
export function RewardsBoard() {
  const fixed = useProjectScope();
  return (
    <BkList
      title="Вознаграждения"
      config={rewardConfig}
      queries={rewardQueries}
      fixed={fixed}
      plainEmpty
      empty="Вознаграждений нет"
      cols={[
        {
          header: "Сотрудник",
          cell: (r) => (
            <>
              <UserName id={r.user} />
              {r.role && <div className="text-[13px] text-muted">{r.role}</div>}
            </>
          ),
        },
        {
          header: "Правило",
          cell: (r) => (
            <span className="text-[13px]">
              {label(rewardKinds, r.kind)}
              {r.rate && `: ${q(r.rate)}%${r.base ? ` × ${label(rewardBases, r.base)}` : ""}`}
              {r.fixed && ` + ${q(r.fixed)}`}
              {r.limit && ` (лимит ${q(r.limit)})`}
            </span>
          ),
        },
        { header: "Этап", cell: (r) => label(rewardStatuses, r.status) },
        { header: "Начислено", right: true, cell: () => "—" },
        { header: "Выплачено", right: true, cell: () => "—" },
      ]}
      form={{ id: "reward-new", title: "Новое правило вознаграждения" }}
    />
  );
}

/** «Финансы» объекта: итоги и все денежные таблицы с формами, как на бэкенде. */
export function FinanceBoard() {
  const fixed = useProjectScope();
  const canExp = usePermission("fin.expenses");
  const canPay = usePermission("fin.payments");
  const canDocs = usePermission("fin.docs");
  const canRew = usePermission("fin.rewards");
  const canAdd = usePermission(expenseConfig.editPerm ?? "");
  return (
    <>
      {canAdd && <AddTop target="expense-new" />}
      <FinanceTotals />
      {canExp && (
        <BkList
          title="Расходы"
          head={<Csv path="/expenses/" />}
          config={expenseConfig}
          queries={expenseQueries}
          fixed={fixed}
          plainEmpty
          empty="Расходов нет"
          cols={[
            { header: "Дата", cell: (e) => d(e.spent_on) },
            { header: "Статья", cell: (e) => label(expenseCategories, e.category) },
            {
              header: "Контрагент",
              cell: (e) => (
                <>
                  {e.counterparty || "—"}
                  {e.note && <div className="text-[13px] text-muted">{e.note}</div>}
                </>
              ),
            },
            { header: "Вид", cell: (e) => label(expenseKinds, e.kind) },
            { header: "Сумма", right: true, cell: (e) => `${q(e.amount)} ${e.currency}` },
            { header: "Оплачено", right: true, cell: (e) => q(e.paid_amount) },
          ]}
          form={{ id: "expense-new", title: "Новый расход" }}
        />
      )}
      {canPay && (
        <BkList
          title="Оплаты от заказчика"
          head={<Csv path="/payments/" />}
          config={paymentConfig}
          queries={paymentQueries}
          fixed={fixed}
          plainEmpty
          empty="Оплат нет"
          cols={[
            { header: "Дата", cell: (x) => d(x.paid_on) },
            { header: "Вид", cell: (x) => label(paymentKinds, x.kind) },
            { header: "Договор", cell: (x) => (x.contract ? `№${x.contract}` : "—") },
            { header: "Сумма", right: true, cell: (x) => `${q(x.amount)} ${x.currency}` },
          ]}
          form={{ id: "payment-new", title: "Новая оплата" }}
        />
      )}
      {canDocs && <ActsBoard />}
      {canDocs && (
        <BkList
          title="Платёжные комплекты"
          config={payKitConfig}
          queries={payKitQueries}
          fixed={fixed}
          plainEmpty
          empty="Комплектов нет"
          cols={[
            { header: "Название", cell: (k) => k.title },
            { header: "Акт", cell: (k) => (k.act ? `№${k.act}` : "—") },
            {
              header: "Документы",
              cell: (k) => (
                <span className="text-[13px]">
                  {yes(k.has_act)} акт · {yes(k.has_invoice)} счёт-фактура · {yes(k.has_ks)} справка
                  · {yes(k.has_photo)} фото
                </span>
              ),
            },
            { header: "Статус", cell: (k) => label(payKitStatuses, k.status) },
          ]}
          form={{ id: "kit-new", title: "Новый платёжный комплект" }}
        />
      )}
      {canRew && <RewardsBoard />}
    </>
  );
}

/** «Снабжение»: списки материалов объекта, как на бэкенде. */
export function SupplyBoard() {
  const p = useProject();
  const canAdd = usePermission(supplyConfig.createPerm ?? "");
  const { data, error } = supplyQueries.useList({
    ...LOOKUP_PAGE,
    project: p.id,
    ordering: "-created_at",
  });
  const { data: items } = supplyItemQueries.useList(LOOKUP_PAGE);
  const [open, setOpen] = useState<Supply | null>(null);
  const rows = data?.results ?? [];
  const of = (id: number) => (items?.results ?? []).filter((i) => i.supply === id);
  return (
    <>
      <HeaderExtra
        action={
          canAdd && (
            <RecordCreateButton
              config={supplyConfig}
              queries={supplyQueries}
              fixed={{ project: p.id }}
            >
              Новый список
            </RecordCreateButton>
          )
        }
      />
      <Hint
        id="supply"
        what="Перечень товаров из каталога, которые нужны на объект, с количеством."
        todo="Нажмите «+ Новый список», выберите товары из каталога и укажите, сколько нужно. Общая сумма посчитается сама."
      />
      <Card>
        {error ? (
          <Alert>{getErrorMessage(error)}</Alert>
        ) : (
          <BkTable
            head={["Название", "Создано", "Кто", "Позиций", "Сумма"]}
            right={[3, 4]}
            empty="Списков пока нет"
            hasRows={rows.length > 0}
          >
            {rows.map((s) => {
              const its = of(s.id);
              const total = its.reduce(
                (a, i) => a + Number(i.quantity) * Number(i.unit_price ?? 0),
                0,
              );
              return (
                <tr key={s.id} className="hover:bg-row-hover">
                  <Td>
                    <button
                      type="button"
                      className="font-semibold text-accent-line hover:underline"
                      onClick={() => setOpen(s)}
                    >
                      {s.title}
                    </button>
                  </Td>
                  <Td>{dayjs(s.created_at).format("DD.MM.YYYY HH:mm")}</Td>
                  <Td>
                    <UserName id={s.created_by} />
                  </Td>
                  <Td right>{its.length}</Td>
                  <Td right>
                    {its.some((i) => i.unit_price !== undefined)
                      ? `${q(total)} ${p.currency === "KGS" ? "сом" : p.currency}`
                      : "—"}
                  </Td>
                </tr>
              );
            })}
          </BkTable>
        )}
      </Card>
      <p>
        <Link to="/projects" className="text-accent-line hover:underline">
          ← К списку проектов
        </Link>
      </p>
      <Modal
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        title={open?.title ?? ""}
        size="lg"
      >
        {open && <SupplyDetails supply={open} />}
      </Modal>
    </>
  );
}

/** «Склад» объекта: остатки склада объекта и запросы, как на бэкенде. */
export function WarehouseBoard() {
  const p = useProject();
  const canRequest = usePermission("supply.view");
  const { data: whs } = warehouseQueries.useList({ ...LOOKUP_PAGE, project: p.id });
  const wh = whs?.results.find((w) => w.project === p.id);
  const { data: balance, error } = useStockBalance({ project: p.id });
  const moves = stockMoveQueries.useList({ ...LOOKUP_PAGE, project: p.id, ordering: "-date" });
  const rows = balance ?? [];
  const canAssign = usePermission("supply.edit");
  const users = useEmployeeOptions();
  const assign = warehouseQueries.useUpdate();
  const [resp, setResp] = useState("");
  return (
    <>
      <Card>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-head text-[18px] font-bold">{wh?.name ?? `Объект: ${p.name}`}</h2>
          {canRequest && (
            <Link to="/warehouse">
              <Button variant="primary" className="min-h-8 px-2.5 text-[13px] font-semibold">
                Запросить товар
              </Button>
            </Link>
          )}
        </div>
        <p className="mb-3 text-[13px] text-muted">
          Ответственный: {wh?.responsible ? <UserName id={wh.responsible} /> : "не назначен"}
        </p>
        {wh && canAssign && users && (
          <div className="mb-3 flex gap-2">
            <select
              className="min-h-10 flex-1 rounded-ctl border border-field bg-field-bg px-3"
              value={resp || String(wh.responsible ?? "")}
              onChange={(e) => setResp(e.target.value)}
            >
              <option value="">---------</option>
              {users.map((u) => (
                <option key={u.code} value={u.code}>
                  {u.label}
                </option>
              ))}
            </select>
            <Button
              className="min-h-10 px-3 text-[13px] font-semibold"
              disabled={assign.isPending}
              onClick={() =>
                assign.mutate(
                  { id: wh.id, data: { responsible: resp ? Number(resp) : null } } as never,
                  {
                    onSuccess: () => toast.success("Ответственный назначен"),
                    onError: (e) => toast.error(getErrorMessage(e)),
                  },
                )
              }
            >
              Назначить ответственным
            </Button>
          </div>
        )}
        {error ? (
          <Alert>{getErrorMessage(error)}</Alert>
        ) : (
          <BkTable
            head={["Товар", "Остаток", "Цена"]}
            right={[1, 2]}
            empty="На складе объекта пока пусто"
            hasRows={rows.length > 0}
          >
            {rows.map((r) => (
              <tr key={`${r.product.id}-${r.warehouse.id}`}>
                <Td>
                  <strong>{r.product.name}</strong>
                  <div className="text-[13px] text-muted">{r.product.sku}</div>
                </Td>
                <Td right>
                  {q(r.physical)} {r.product.unit}
                </Td>
                <Td right>—</Td>
              </tr>
            ))}
          </BkTable>
        )}
      </Card>
      <Card>
        <h2 className="mb-2 font-head text-[18px] font-bold">Запросы</h2>
        {(moves.data?.results ?? []).map((m) => (
          <p key={m.id} className="text-[14px]">
            <span className="text-accent-line">№{m.id}</span> · {d(m.date)} · {m.qty} ·{" "}
            {m.receiver || m.crew || "—"}
          </p>
        ))}
        {!moves.data?.results.length && <p className="text-muted">Запросов нет.</p>}
      </Card>
    </>
  );
}

/** «Чат» объекта: подзаголовок в шапке и переписка. */
export function ChatBoard() {
  const p = useProject();
  return (
    <>
      <HeaderExtra sub="Чат проекта. Видят только люди из команд, отправленных на этот объект (ответственные и участники команд)." />
      <Card className="h-[70vh] overflow-hidden p-0">
        <ChatThread code={`obj:${p.id}`} embedded />
      </Card>
    </>
  );
}
