import { toast } from "sonner";
import dayjs from "dayjs";
import { UserName } from "@/entities/employee";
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
import { Badge, Button } from "@/shared/ui";
import { BkList, InlineSelect } from "@/widgets/dictionary";
import { EstimateTotals, FinanceTotals } from "@/pages/projects";
import { useProject, useProjectScope } from "@/pages/projects/model/context";
import { AddTop } from "@/pages/projects/ui/bk";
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
