import { useState } from "react";
import { Link, useParams } from "react-router";
import dayjs from "dayjs";
import { toast } from "sonner";
import { ArrowLeft, Check, Ruler, X } from "lucide-react";
import {
  crewQueries,
  teamPaymentKinds,
  teamPaymentQueries,
  type TeamPayment,
} from "@/entities/crew";
import { useEmployeeDirectory } from "@/entities/employee";
import { labelOf } from "@/entities/meta";
import { planItemQueries, type PlanItem } from "@/entities/plan";
import { ProjectLink } from "@/entities/project";
import { usePermission } from "@/entities/session";
import { getErrorMessage, statusOf } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import {
  Alert,
  BkTable,
  Button,
  Card,
  ConfirmDialog,
  Empty,
  Field,
  HeadCard,
  Hint,
  Input,
  Select,
  Td,
} from "@/shared/ui";
import { AddBox } from "./ui/kit";
import { err, n, pill, qty } from "./ui/lib";

const som = (v: number) => `${qty(Math.round(v * 100) / 100)}`;

function Kpi({
  value,
  label,
  sub,
  bad,
}: {
  value: number;
  label: string;
  sub?: string;
  bad?: boolean;
}) {
  return (
    <div className="min-w-0 flex-[1_1_40%] rounded-card border border-line bg-surface p-3.5 shadow-card sm:flex-[1_1_180px]">
      <div
        className={cn(
          "font-head text-[24px] leading-[1.1] font-[650] tabular-nums max-sm:text-[19px]",
          bad && "text-bad",
        )}
      >
        {som(value)} <small className="text-[13px] font-normal text-muted">сом</small>
      </div>
      <div className="text-[13px] text-muted">{label}</div>
      {sub && <div className="text-[12.5px] text-muted">{sub}</div>}
    </div>
  );
}

/** «Принято заказчиком»: число и галочка. */
function CustomerQty({ item }: { item: PlanItem }) {
  const save = planItemQueries.useUpdate();
  const [v, setV] = useState(item.customer_qty == null ? "" : String(n(item.customer_qty)));
  return (
    <form
      className="flex items-center justify-end gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(
          { id: item.id, data: { customer_qty: v === "" ? null : v } },
          { onSuccess: () => toast.success("Сохранено"), onError: err },
        );
      }}
    >
      <Input
        type="number"
        min={0}
        step="any"
        className="min-h-8 w-32 py-1 text-right"
        placeholder="нет сведений"
        aria-label="Принято заказчиком"
        value={v}
        onChange={(e) => setV(e.target.value)}
      />
      <Button
        type="submit"
        size="sm"
        className="px-2"
        aria-label="Сохранить"
        disabled={save.isPending}
      >
        <Check size={15} />
      </Button>
    </form>
  );
}

/** «Объёмы и расчёты» бригады, как teams/report.html у бэкенда. */
export function CrewReport() {
  const id = Number(useParams().id);
  const crewQ = crewQueries.useItem(id);
  const money = usePermission("fin.crewpay");
  const canCheck = usePermission("trials.check");
  const { nameOf } = useEmployeeDirectory();
  const payments =
    teamPaymentQueries
      .useList({ ...LOOKUP_PAGE, team: id, ordering: "-paid_at" }, { enabled: money })
      .data?.results.filter((p) => p.team === id) ?? [];
  const items = (planItemQueries.useList({ ...LOOKUP_PAGE, crew: id }).data?.results ?? []).filter(
    (i) => i.crew === id && i.volume != null && n(i.volume) > 0,
  );
  const addPay = teamPaymentQueries.useCreate();
  const removePay = teamPaymentQueries.useRemove();
  const [pay, setPay] = useState({
    kind: "advance",
    amount: "",
    paid_at: dayjs().format("YYYY-MM-DD"),
    comment: "",
  });
  const [drop, setDrop] = useState<TeamPayment | null>(null);

  const crew = crewQ.data;
  if (crewQ.isLoading) return <Card className="h-40 animate-pulse" />;
  if (crewQ.error || !crew)
    return (
      <Card>
        {statusOf(crewQ.error) === 404 ? (
          <Empty title="Команда не найдена">Возможно, её удалили.</Empty>
        ) : (
          <Alert>{getErrorMessage(crewQ.error)}</Alert>
        )}
      </Card>
    );

  const rate = (i: PlanItem) => n(i.rate);
  const claimedCost = items.reduce((s, i) => s + n(i.claimed) * rate(i), 0);
  const accrued = items.reduce((s, i) => s + n(i.closed) * rate(i), 0);
  const paid = payments.filter((p) => p.kind !== "deduction").reduce((s, p) => s + n(p.amount), 0);
  const held = payments.filter((p) => p.kind === "deduction").reduce((s, p) => s + n(p.amount), 0);
  const debt = accrued - held - paid;

  return (
    <div className="space-y-4">
      <div>
        <Link to={`/teams/crews/${id}/act`}>
          <Button size="sm">Акт закрытия</Button>
        </Link>
      </div>
      <HeadCard
        title={crew.name}
        subtitle={
          <>
            {crew.chief
              ? `Команда, ответственный: ${nameOf(crew.chief) || `№${crew.chief}`}`
              : "Команда, ответственный не назначен"}
            {crew.specialty && ` · ${crew.specialty}`}
          </>
        }
        actions={
          <Link to="/teams">
            <Button size="sm">
              <ArrowLeft size={15} /> Все команды
            </Button>
          </Link>
        }
      />
      <Hint
        id="team_report"
        what="Сколько работ по договору заявила команда, сколько проверено и закрыто, и сколько денег ей причитается."
        todo="Объём и расценку задают в плане работ объекта. Когда команда заявляет объём, а проверяющий его принимает, сумма «Начислено» растёт сама. Аванс, выплату и удержание записывает бухгалтер."
      />

      {money && (
        <>
          <div className="flex flex-wrap gap-3 max-sm:gap-2">
            <Kpi value={claimedCost} label="Заявленная стоимость" />
            <Kpi value={accrued} label="Начислено" />
            <Kpi
              value={paid}
              label="Выплачено"
              sub={held ? `удержано: ${som(held)} сом` : undefined}
            />
            <Kpi
              value={Math.abs(debt)}
              label={debt < 0 ? "Переплата" : "Задолженность"}
              bad={debt > 0}
            />
          </div>

          <Card>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <h2 className="font-head text-[18px] font-bold">Аванс, выплата, удержание</h2>
              <AddBox
                label="+ Записать"
                primary
                submit="Записать"
                pending={addPay.isPending}
                onSubmit={async () => {
                  try {
                    await addPay.mutateAsync({ team: id, ...pay, comment: pay.comment.trim() });
                    setPay({ ...pay, amount: "", comment: "" });
                    toast.success("Записано");
                    return true;
                  } catch (e) {
                    err(e);
                    return false;
                  }
                }}
              >
                <Field label="Вид">
                  <Select
                    value={pay.kind}
                    onChange={(e) => setPay({ ...pay, kind: e.target.value })}
                  >
                    {teamPaymentKinds.map((k) => (
                      <option key={k.code} value={k.code}>
                        {k.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Сумма, сом">
                  <Input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={pay.amount}
                    onChange={(e) => setPay({ ...pay, amount: e.target.value })}
                  />
                </Field>
                <Field label="Дата">
                  <Input
                    required
                    type="date"
                    value={pay.paid_at}
                    onChange={(e) => setPay({ ...pay, paid_at: e.target.value })}
                  />
                </Field>
                <Field label="Комментарий">
                  <Input
                    maxLength={255}
                    value={pay.comment}
                    onChange={(e) => setPay({ ...pay, comment: e.target.value })}
                  />
                </Field>
              </AddBox>
            </div>
            {payments.length ? (
              <BkTable
                head={["Дата", "Вид", "Сумма, сом", "Комментарий", ""]}
                right={[2]}
                hasRows
                empty=""
              >
                {payments.map((p) => (
                  <tr key={p.id}>
                    <Td className="text-[13px]">{dayjs(p.paid_at).format("DD.MM.YYYY")}</Td>
                    <Td>
                      <span
                        className={cn(
                          pill,
                          p.kind === "deduction"
                            ? "bg-warn-soft text-warn-ink"
                            : "bg-ok-soft text-ok",
                        )}
                      >
                        {labelOf(teamPaymentKinds, p.kind)}
                      </span>
                    </Td>
                    <Td right className="tabular-nums">
                      {p.kind === "deduction" && "−"}
                      {som(n(p.amount))}
                    </Td>
                    <Td>{p.comment || "—"}</Td>
                    <Td right>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="px-2"
                        aria-label="Удалить"
                        onClick={() => setDrop(p)}
                      >
                        <X size={15} />
                      </Button>
                    </Td>
                  </tr>
                ))}
              </BkTable>
            ) : (
              <p className="text-muted">Платежей пока нет.</p>
            )}
          </Card>
        </>
      )}

      <Card>
        <h2 className="mb-3 font-head text-[18px] font-bold">Работы по объёмам</h2>
        {items.length ? (
          <BkTable
            head={[
              "Работа",
              "Объект",
              "Договорный объём",
              "Заявлено",
              "Проверено",
              "Закрыто",
              "Принято заказчиком",
              "Осталось выполнить",
              "Ожидает проверки",
              "Осталось закрыть",
            ]}
            right={[2, 3, 4, 5, 6, 7, 8, 9]}
            hasRows
            empty=""
          >
            {items.map((i) => {
              const u = ` ${i.unit}`;
              const vol = n(i.volume);
              const cell = (v: number) => (
                <Td right className="whitespace-nowrap tabular-nums">
                  {qty(Math.max(0, v))}
                  {u}
                </Td>
              );
              return (
                <tr key={i.id}>
                  <Td>
                    <strong>{i.title}</strong>
                    {i.assignee && (
                      <div className="text-[12.5px] text-muted">{nameOf(i.assignee)}</div>
                    )}
                  </Td>
                  <Td>
                    <ProjectLink id={i.project} />
                  </Td>
                  {cell(vol)}
                  {cell(n(i.claimed))}
                  {cell(n(i.checked))}
                  {cell(n(i.closed))}
                  <Td right>
                    {canCheck ? (
                      <CustomerQty item={i} />
                    ) : i.customer_qty == null ? (
                      <span className="text-muted">нет сведений</span>
                    ) : (
                      <span className="whitespace-nowrap">
                        {qty(n(i.customer_qty))}
                        {u}
                      </span>
                    )}
                  </Td>
                  {cell(vol - n(i.claimed))}
                  {cell(n(i.claimed) - n(i.checked))}
                  {cell(vol - n(i.closed))}
                </tr>
              );
            })}
          </BkTable>
        ) : (
          <div className="py-8 text-center">
            <Ruler size={32} className="mx-auto text-muted" />
            <h3 className="mt-2 font-head text-[17px] font-bold">Работ с объёмом пока нет</h3>
            <p className="mx-auto mt-1.5 max-w-xl text-muted">
              В плане работ объекта при добавлении работы укажите договорный объём и единицу,
              например 1000 м, и поручите её этой команде.
            </p>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!drop}
        onOpenChange={(o) => !o && setDrop(null)}
        title="Удалить запись"
        confirmLabel="Удалить"
        danger
        pending={removePay.isPending}
        onConfirm={() =>
          drop && removePay.mutate(drop.id, { onSuccess: () => setDrop(null), onError: err })
        }
      >
        Удалить запись?
      </ConfirmDialog>
    </div>
  );
}
