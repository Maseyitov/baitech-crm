import { useRef, useState, type ReactNode, type RefObject } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { toast } from "sonner";
import { Download, Plus } from "lucide-react";
import { useEmployeeDirectory } from "@/entities/employee";
import { productQueries, useProductOptions } from "@/entities/product";
import { useProjectOptions } from "@/entities/project";
import { useMe, usePermission } from "@/entities/session";
import {
  moveTypes,
  stockMoveQueries,
  useStockBalance,
  warehouseKinds,
  warehouseQueries,
  type Warehouse,
} from "@/entities/stock";
import { api, getErrorMessage, statusOf } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { formatQty } from "@/shared/lib/qty";
import {
  Alert,
  BkTable,
  Button,
  Card,
  Field,
  FormCard,
  formPayload,
  HeadCard,
  Input,
  Select,
  Td,
  type FormSpec,
} from "@/shared/ui";
import { ChipNav, ChipRow, TopAdd } from "./ui/kit";

const err = (e: unknown) => toast.error(getErrorMessage(e));
const NAV = [
  { to: "/warehouse/balance", label: "Остатки" },
  { to: "/warehouse/moves", label: "Движения" },
  { to: "/warehouse/warehouses", label: "Склады" },
  { to: "/warehouse/requests", label: "Запросы" },
];

/** Общая рамка раздела «Склад» как у бэкенда: кнопка сверху, шапка, пилюли разделов. */
function Shell({
  title,
  top,
  head,
  children,
}: {
  title: string;
  top?: ReactNode;
  head?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4">
      {top}
      <HeadCard title={title} actions={head} />
      <ChipNav items={NAV} />
      {children}
    </div>
  );
}

const byName = (a: Warehouse, b: Warehouse) => (a.name ?? "").localeCompare(b.name ?? "", "ru");
const useWarehouses = () =>
  (warehouseQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }).data?.results ?? [])
    .slice()
    .sort(byName);

/** CSV для Excel: «;» и BOM, чтобы кириллица открылась без каракулей. */
function downloadCsv(name: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const text = "\ufeff" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ---------- Остатки ---------- */

export function BalancePage() {
  const [sp, setSp] = useSearchParams();
  const wh = sp.get("wh") ?? "";
  const navigate = useNavigate();
  const canMove = usePermission("supply.edit");
  const canExport = usePermission("fin.export");
  const canRequest = usePermission("supply.view");
  const whs = useWarehouses();
  const current = whs.find((w) => String(w.id) === wh);
  const main = current?.kind === "main";
  const catalog =
    productQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }, { enabled: main }).data?.results ??
    [];
  const balance = useStockBalance(wh ? { wh: Number(wh) } : {});
  const rows = (balance.data ?? [])
    .slice()
    .sort((a, b) => (a.product.name ?? "").localeCompare(b.product.name ?? "", "ru"));

  return (
    <Shell
      title="Склад"
      top={
        canMove && (
          <TopAdd label="+ Добавить движение" onClick={() => navigate("/warehouse/moves")} />
        )
      }
      head={
        canExport && (
          <Button
            size="sm"
            disabled={!rows.length || main}
            onClick={() =>
              downloadCsv("Остатки.csv", [
                ["Товар", "Артикул", "Склад", "Остаток", "Ед.", "В резерве", "Доступно"],
                ...rows.map((r) => [
                  r.product.name,
                  r.product.sku,
                  r.warehouse.name,
                  formatQty(r.physical),
                  r.product.unit,
                  formatQty(r.reserved),
                  formatQty(r.available),
                ]),
              ])
            }
          >
            <Download size={14} /> Экспорт CSV
          </Button>
        )
      }
    >
      <Card>
        <ChipRow
          items={[["", "Все склады"], ...whs.map((w): [string, string] => [String(w.id), w.name])]}
          value={wh}
          onChange={(v) => setSp(v ? { wh: v } : {}, { replace: true })}
        />
        {main ? (
          <div className="rounded-card border border-line p-4">
            <p className="text-muted">
              Основной склад — это каталог товаров: здесь есть всё, что в каталоге, остаток не
              ведётся. Берите товар запросом на свой склад.
            </p>
            {canRequest && (
              <Link to="/warehouse/requests" className="mt-2 inline-block">
                <Button variant="primary" size="sm">
                  Новый запрос
                </Button>
              </Link>
            )}
            <ul className="mt-2 space-y-1">
              {catalog.map((p) => (
                <li key={p.id} className="pop-in">
                  <strong>{p.name}</strong>{" "}
                  {p.sku && <span className="text-[13px] text-muted">{p.sku}</span>}
                </li>
              ))}
            </ul>
          </div>
        ) : balance.isError ? (
          <Alert>{getErrorMessage(balance.error)}</Alert>
        ) : (
          <BkTable
            head={["Товар", "Склад", "Остаток", "В резерве", "Доступно"]}
            right={[2, 3, 4]}
            hasRows={rows.length > 0}
            empty={balance.isLoading ? "Загрузка…" : "На складе пока пусто"}
            emptySub={
              !balance.isLoading && "Добавьте склад и оформите поступление или начальный остаток."
            }
          >
            {rows.map((r) => (
              <tr key={`${r.product.id}-${r.warehouse.id}`} className="pop-in">
                <Td>
                  <strong>{r.product.name}</strong>
                  {r.product.sku && <div className="text-[13px] text-muted">{r.product.sku}</div>}
                </Td>
                <Td>{r.warehouse.name}</Td>
                <Td right className="whitespace-nowrap tabular-nums">
                  {formatQty(r.physical)} {r.product.unit}
                </Td>
                <Td right className="tabular-nums">
                  {formatQty(r.reserved)}
                </Td>
                <Td right className="tabular-nums">
                  <strong>{formatQty(r.available)}</strong>
                </Td>
              </tr>
            ))}
          </BkTable>
        )}
      </Card>
    </Shell>
  );
}

/* ---------- Движения ---------- */

export function MovesPage() {
  const canEdit = usePermission("supply.edit");
  const [type, setType] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const whs = useWarehouses();
  const products = useProductOptions() ?? [];
  const projects = useProjectOptions() ?? [];
  const moves =
    stockMoveQueries.useList({ ...LOOKUP_PAGE, ordering: "-date", ...(type && { type }) }).data
      ?.results ?? [];
  const shown = type ? moves.filter((m) => m.type === type) : moves;
  const create = stockMoveQueries.useCreate();
  const whName = (id: number | null) => whs.find((w) => w.id === id)?.name ?? "—";
  const productName = (id: number) =>
    products.find((p) => p.code === String(id))?.label.replace(/ \([^)]*\)$/, "") ?? `Товар №${id}`;
  const projectName = (id: number | null) =>
    id ? (projects.find((p) => p.code === String(id))?.label ?? `Объект №${id}`) : "—";
  const whOptions = whs.map((w) => ({ code: String(w.id), label: w.name }));

  const fields: FormSpec[] = [
    { name: "type", label: "Операция", type: "select", required: true, options: moveTypes },
    {
      name: "product",
      label: "Товар",
      type: "select",
      ref: true,
      required: true,
      options: products,
    },
    { name: "wh", label: "Склад", type: "select", ref: true, options: whOptions },
    { name: "wh_to", label: "Склад-получатель", type: "select", ref: true, options: whOptions },
    { name: "qty", label: "Количество", type: "number", required: true },
    { name: "project", label: "Объект", type: "select", ref: true, options: projects },
    { name: "receiver", label: "Получатель" },
    { name: "crew", label: "Бригада" },
    { name: "receipt_confirmed", label: "Получение подтверждено", type: "checkbox" },
    { name: "serials", label: "Серийные номера" },
    {
      name: "date",
      label: "Дата",
      type: "date",
      required: true,
      initial: dayjs().format("YYYY-MM-DD"),
    },
    { name: "basis", label: "Основание / источник" },
  ];

  return (
    <Shell title="Движения склада" top={canEdit && <TopAdd target={form} />}>
      {canEdit && (
        <FormCard
          ref={form}
          title="Новая операция"
          submit="Записать"
          fields={fields}
          pending={create.isPending}
          error={create.error}
          errorText={getErrorMessage}
          onSubmit={async (v) => {
            try {
              await create.mutateAsync(formPayload(fields, v) as never);
              toast.success("Операция записана");
              return true;
            } catch {
              return false;
            }
          }}
        />
      )}
      <Card>
        <ChipRow
          items={[["", "Все"], ...moveTypes.map((t): [string, string] => [t.code, t.label])]}
          value={type}
          onChange={setType}
        />
        <BkTable
          head={["Дата", "Операция", "Товар", "Кол-во", "Склад", "Объект", "Основание"]}
          right={[3]}
          hasRows={shown.length > 0}
          empty="Операций нет"
        >
          {shown.map((m) => (
            <tr key={m.id} className="pop-in">
              <Td className="text-[13px] whitespace-nowrap">
                {dayjs(m.date).format("DD.MM.YYYY")}
              </Td>
              <Td>{moveTypes.find((t) => t.code === m.type)?.label ?? m.type}</Td>
              <Td>{productName(m.product)}</Td>
              <Td right className="tabular-nums">
                {formatQty(m.qty)}
              </Td>
              <Td>
                {whName(m.wh)}
                {m.wh_to && <> → {whName(m.wh_to)}</>}
              </Td>
              <Td>{projectName(m.project)}</Td>
              <Td className="text-[13px]">
                {m.basis}
                {m.receiver && <> · {m.receiver}</>}
              </Td>
            </tr>
          ))}
        </BkTable>
      </Card>
    </Shell>
  );
}

/* ---------- Склады ---------- */

function Responsible({ w, people }: { w: Warehouse; people: { id: number; full_name: string }[] }) {
  const update = warehouseQueries.useUpdate();
  const [v, setV] = useState(w.responsible ? String(w.responsible) : "");
  return (
    <form
      className="mt-1 inline-flex flex-wrap gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        update.mutate(
          { id: w.id, data: { responsible: v ? Number(v) : null } },
          { onSuccess: () => toast.success("Ответственный назначен"), onError: err },
        );
      }}
    >
      <Select
        aria-label={`Ответственный: ${w.name}`}
        className="min-h-8 w-auto max-w-full py-1 text-[14px]"
        value={v}
        onChange={(e) => setV(e.target.value)}
      >
        <option value="">— ответственный не назначен —</option>
        {people.map((u) => (
          <option key={u.id} value={u.id}>
            {u.full_name}
          </option>
        ))}
      </Select>
      <Button type="submit" size="sm" disabled={update.isPending}>
        Назначить
      </Button>
    </form>
  );
}

export function WarehousesPage() {
  const canEdit = usePermission("supply.edit");
  const form = useRef<HTMLFormElement>(null);
  const whs = useWarehouses();
  const { list: people, nameOf } = useEmployeeDirectory();
  const projects = useProjectOptions() ?? [];
  const create = warehouseQueries.useCreate();
  const active = people.filter((u) => u.is_active);
  const fields: FormSpec[] = [
    { name: "name", label: "Название", required: true },
    {
      name: "kind",
      label: "Тип",
      type: "select",
      empty: null,
      initial: "main",
      options: warehouseKinds,
    },
    { name: "project", label: "Объект", type: "select", ref: true, options: projects },
    {
      name: "responsible",
      label: "Ответственный",
      type: "select",
      ref: true,
      options: active.map((u) => ({ code: String(u.id), label: u.full_name })),
    },
    { name: "address", label: "Адрес" },
    { name: "active", label: "Работает", type: "checkbox", initial: true },
  ];

  return (
    <Shell title="Склады" top={canEdit && <TopAdd target={form} />}>
      <Card>
        <ul className="space-y-3">
          {whs.map((w) => (
            <li key={w.id} className="pop-in">
              <strong>{w.name}</strong>{" "}
              <span className="text-[13px] text-muted">
                {warehouseKinds.find((k) => k.code === w.kind)?.label ?? w.kind}
                {w.project && <> · {projects.find((p) => p.code === String(w.project))?.label}</>}
                {w.responsible && <> · {nameOf(w.responsible)}</>} {w.address}
              </span>
              {!w.active && (
                <span className="ml-1.5 rounded-full bg-row px-2 py-0.5 text-[12px] text-muted">
                  закрыт
                </span>
              )}
              {canEdit && active.length > 0 && (
                <div>
                  <Responsible key={w.responsible ?? 0} w={w} people={active} />
                </div>
              )}
            </li>
          ))}
          {!whs.length && <li className="text-muted">Складов пока нет</li>}
        </ul>
      </Card>
      {canEdit && (
        <FormCard
          ref={form}
          title="Новый склад"
          submit="Добавить"
          fields={fields}
          pending={create.isPending}
          error={create.error}
          errorText={getErrorMessage}
          onSubmit={async (v) => {
            try {
              await create.mutateAsync(formPayload(fields, v) as never);
              toast.success("Склад добавлен");
              return true;
            } catch {
              return false;
            }
          }}
        />
      )}
    </Shell>
  );
}

/* ---------- Запросы ---------- */

interface Line {
  key: number;
  product: string;
  qty: string;
  comment: string;
}

let lineKey = 0;
const newLine = (): Line => ({ key: ++lineKey, product: "", qty: "", comment: "" });

function RequestForm({
  form,
  onSent,
}: {
  form: RefObject<HTMLFormElement | null>;
  onSent: () => void;
}) {
  const me = useMe().data;
  const canManage = usePermission("supply.edit");
  const qc = useQueryClient();
  const whs = useWarehouses();
  const products = useProductOptions() ?? [];
  const manager = me?.role === "founder" || canManage;
  // «Ваш» склад: тот, за который вы отвечаете. Владелец и снабжение запрашивают на любой
  // рабочий склад, кроме основного (он — каталог).
  const mine = whs.filter(
    (w) => w.active && (w.responsible === me?.id || (manager && w.kind !== "main")),
  );
  const [toWh, setToWh] = useState("");
  const [fromWh, setFromWh] = useState("");
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<Line[]>(() => [newLine()]);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const to = toWh || String(mine[0]?.id ?? "");
  const from = whs.filter((w) => w.active && String(w.id) !== to);
  const setLine = (key: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  if (!mine.length)
    return (
      <Card className="py-8">
        <h2 className="font-head text-[18px] font-bold">За вами не закреплён склад</h2>
        <p className="mt-1.5 text-muted">
          Попросите владельца назначить вас ответственным за склад (раздел «Склады»).
        </p>
      </Card>
    );

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const items = lines
      .filter((l) => l.product && l.qty.trim())
      .map((l) => ({ product: Number(l.product), qty: l.qty.trim(), comment: l.comment.trim() }));
    const problems = [
      ...(!from.some((w) => String(w.id) === fromWh)
        ? ["Выберите склад, у которого запрашиваете."]
        : []),
      ...(!items.length ? ["Добавьте хотя бы один товар с количеством."] : []),
    ];
    setErrors(problems);
    if (problems.length) return;
    setPending(true);
    try {
      await api.post("/stock-requests/", {
        to_wh: Number(to),
        from_wh: Number(fromWh),
        note: note.trim(),
        items,
      });
      toast.success("Запрос отправлен");
      void qc.invalidateQueries({ queryKey: ["stock-requests"] });
      onSent();
    } catch (e2) {
      setErrors([
        statusOf(e2) === 404
          ? "Сервер пока не принимает запросы между складами: на бэкенде нет API /stock-requests/."
          : getErrorMessage(e2),
      ]);
    } finally {
      setPending(false);
    }
  };

  return (
    <form ref={form} noValidate onSubmit={send}>
      <Card className="space-y-3">
        {errors.length > 0 && (
          <Alert>
            {errors.map((x) => (
              <div key={x}>{x}</div>
            ))}
          </Alert>
        )}
        <Field label="Нужно на склад (ваш)">
          <Select value={to} onChange={(e) => setToWh(e.target.value)}>
            {mine.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Запросить у склада">
          <Select value={fromWh} onChange={(e) => setFromWh(e.target.value)}>
            <option value="">—</option>
            {from.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Комментарий к запросу">
          <Input maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <h3 className="font-head text-[16px] font-bold">Что нужно</h3>
        <div className="space-y-2">
          {lines.map((l) => (
            <div key={l.key} className="pop-in grid gap-2 md:grid-cols-[2fr_1fr_2fr]">
              <Select
                aria-label="Товар"
                value={l.product}
                onChange={(e) => setLine(l.key, { product: e.target.value })}
              >
                <option value="">— товар —</option>
                {products.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.label}
                  </option>
                ))}
              </Select>
              <Input
                aria-label="Кол-во"
                placeholder="Кол-во"
                inputMode="decimal"
                value={l.qty}
                onChange={(e) => setLine(l.key, { qty: e.target.value })}
              />
              <Input
                aria-label="Комментарий"
                placeholder="Комментарий"
                maxLength={300}
                value={l.comment}
                onChange={(e) => setLine(l.key, { comment: e.target.value })}
              />
            </div>
          ))}
        </div>
        <Button type="button" size="sm" onClick={() => setLines((ls) => [...ls, newLine()])}>
          <Plus size={14} /> Добавить товар
        </Button>
        <div>
          <Button type="submit" variant="primary" disabled={pending}>
            Отправить запрос
          </Button>
        </div>
      </Card>
    </form>
  );
}

interface StockRequest {
  id: number;
  status: string;
  status_display?: string;
  problem?: boolean;
  from_wh: number | null;
  to_wh: number | null;
  items?: unknown[];
  items_count?: number;
  created_at: string;
  created_by?: number | null;
}

/** Статусы как у бэкенда; синонимы кодов сводятся к одному ключу. */
const REQUEST_STATUSES: [string, string][] = [
  ["pending", "Ожидает ответа"],
  ["sent", "Отправлено, ждёт приёмки"],
  ["accepted", "Принято"],
  ["rejected", "Отказано"],
];
const STATUS_ALIAS: Record<string, string> = {
  new: "pending",
  draft: "pending",
  waiting: "pending",
  pending: "pending",
  sent: "sent",
  shipped: "sent",
  in_transit: "sent",
  accepted: "accepted",
  received: "accepted",
  done: "accepted",
  rejected: "rejected",
  declined: "rejected",
  refused: "rejected",
  cancelled: "rejected",
};
const statusKey = (s: string) => STATUS_ALIAS[s] ?? s;
const requestDot: Record<string, string> = {
  sent: "bg-warn",
  accepted: "bg-ok",
  rejected: "bg-bad",
};

/** «Запросы между складами»: входящие и исходящие, фильтр по статусу. */
function RequestList() {
  const me = useMe().data;
  const whs = useWarehouses();
  const [box, setBox] = useState<"all" | "in" | "out">("all");
  const [status, setStatus] = useState("");
  const q = useQuery({
    queryKey: ["stock-requests"],
    queryFn: () =>
      api
        .get<StockRequest[] | { results: StockRequest[] }>("/stock-requests/", {
          params: { page_size: 500, ordering: "-created_at" },
        })
        .then((r) => (Array.isArray(r.data) ? r.data : (r.data?.results ?? []))),
    retry: (n, e) => statusOf(e) !== 404 && n < 2,
  });
  const all = q.data ?? [];
  const mineIds = new Set(whs.filter((w) => w.responsible === me?.id).map((w) => w.id));
  const inBox = all.filter((r) =>
    box === "in"
      ? r.from_wh != null && mineIds.has(r.from_wh)
      : box === "out"
        ? (r.to_wh != null && mineIds.has(r.to_wh)) || r.created_by === me?.id
        : true,
  );
  const shown = status ? inBox.filter((r) => statusKey(r.status) === status) : inBox;
  const whName = (id: number | null) => whs.find((w) => w.id === id)?.name ?? "—";
  const label = (r: StockRequest) =>
    r.status_display || REQUEST_STATUSES.find(([k]) => k === statusKey(r.status))?.[1] || r.status;

  return (
    <Card>
      <ChipRow
        items={[
          ["all", "Все"],
          ["in", "Мне (входящие)"],
          ["out", "От меня (исходящие)"],
        ]}
        value={box}
        onChange={setBox}
      />
      <ChipRow
        items={[["", "Любой статус"], ...REQUEST_STATUSES]}
        value={status}
        onChange={setStatus}
      />
      {q.isError && statusOf(q.error) !== 404 && <Alert>{getErrorMessage(q.error)}</Alert>}
      {q.isError && statusOf(q.error) === 404 ? (
        <p className="text-muted">
          Список запросов недоступен: на бэкенде нет API /stock-requests/.
        </p>
      ) : (
        <BkTable
          head={["№", "Откуда", "Куда", "Позиций", "Статус", "Дата"]}
          hasRows={shown.length > 0}
          empty={q.isLoading ? "Загрузка…" : "Запросов нет"}
        >
          {shown.map((r) => (
            <tr key={r.id} className="pop-in">
              <Td className="font-semibold text-accent-line">№{r.id}</Td>
              <Td className="font-semibold">{whName(r.from_wh)}</Td>
              <Td className="font-semibold">{whName(r.to_wh)}</Td>
              <Td>{r.items_count ?? r.items?.length ?? "—"}</Td>
              <Td>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-row px-2 py-0.5 text-[12px] font-semibold">
                  <span
                    aria-hidden
                    className={`size-1.5 rounded-full ${requestDot[statusKey(r.status)] ?? "bg-muted"}`}
                  />
                  {label(r)}
                </span>
                {r.problem && (
                  <span className="ml-1 inline-flex rounded-full bg-bad-soft px-2.5 py-0.5 text-[12.5px] font-semibold text-bad">
                    замечания
                  </span>
                )}
              </Td>
              <Td className="text-[13px] whitespace-nowrap">
                {dayjs(r.created_at).format("DD.MM.YYYY HH:mm")}
              </Td>
            </tr>
          ))}
        </BkTable>
      )}
    </Card>
  );
}

/** «Запросы»: список между складами; «Новый запрос» открывает форму (?new=1), как у бэкенда. */
export function RequestsPage() {
  const canRequest = usePermission("supply.view");
  const form = useRef<HTMLFormElement>(null);
  const [sp, setSp] = useSearchParams();
  const creating = canRequest && sp.get("new") === "1";
  const toList = () => setSp({}, { replace: true });

  if (creating)
    return (
      <Shell title="Новый запрос на склад" top={<TopAdd target={form} />}>
        <div className="pop-in">
          <RequestForm form={form} onSent={toList} />
        </div>
      </Shell>
    );
  return (
    <Shell
      title="Запросы между складами"
      head={
        canRequest && (
          <Button variant="primary" size="sm" onClick={() => setSp({ new: "1" })}>
            Новый запрос
          </Button>
        )
      }
    >
      <div className="pop-in">
        <RequestList />
      </div>
    </Shell>
  );
}
