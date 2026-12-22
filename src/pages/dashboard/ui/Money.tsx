import { useState } from "react";
import { Link } from "react-router";
import { ArrowDownToLine, ArrowUpFromLine, ChevronRight, CircleCheck, Info } from "lucide-react";
import { expenseCategories } from "@/entities/finance";
import { labelOf } from "@/entities/meta";
import { getErrorMessage } from "@/shared/api";
import { cn } from "@/shared/lib/cn";
import { dxCard } from "@/shared/lib/motion";
import { Button, Modal } from "@/shared/ui";
import { shortMoney, type MoneyFlow, type Period } from "../model/money";

const PERIODS: [Period, string][] = [
  ["month", "Месяц"],
  ["quarter", "Квартал"],
  ["year", "Год"],
];
const PREV: Record<Period, string> = {
  month: "к прошлому месяцу",
  quarter: "к прошлому кварталу",
  year: "к прошлому году",
};

/** Столбики за 6 месяцев: пришло (синий), потратили (оранжевый), сверху — сколько осталось. */
const unitOf = (months: MoneyFlow["months"]) => {
  const max = Math.max(...months.flatMap((m) => [Math.abs(m.income), Math.abs(m.spent)]));
  return max >= 1e6 ? { div: 1e6, name: "млн сом" } : { div: 1e3, name: "тыс сом" };
};
const inUnit = (v: number, div: number) =>
  (v / div).toLocaleString("ru-RU", { maximumFractionDigits: div === 1e6 ? 1 : 0 });

function Chart({ months }: { months: MoneyFlow["months"] }) {
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.spent]));
  const { div } = unitOf(months);
  return (
    <div className="grid grid-cols-6 gap-1.5 sm:gap-3" role="img" aria-label="Деньги по месяцам">
      {months.map((m, i) => {
        const left = m.income - m.spent;
        const last = i === months.length - 1;
        return (
          <div key={m.key} className="flex min-w-0 flex-col items-center">
            <span
              className={cn(
                "mb-2 rounded-full px-1.5 py-0.5 text-[10.5px] font-bold whitespace-nowrap tabular-nums sm:px-2 sm:text-[11.5px]",
                left >= 0 ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad",
              )}
            >
              {left >= 0 ? "+" : ""}
              {inUnit(left, div)}
            </span>
            <div className="flex h-[170px] w-full items-end justify-center gap-[3px] border-b border-line sm:gap-1.5">
              {(
                [
                  [m.income, "bg-info", "text-info-ink"],
                  [m.spent, "bg-warn", "text-warn-ink"],
                ] as const
              ).map(([v, bg, ink], k) => (
                <div key={k} className="flex h-full w-[42%] max-w-[34px] flex-col justify-end">
                  <span
                    className={cn(
                      "mb-1 text-center text-[9.5px] font-bold tabular-nums sm:text-[11.5px]",
                      ink,
                    )}
                  >
                    {v ? inUnit(v, div) : ""}
                  </span>
                  <i
                    className={cn(
                      "block rounded-t-[7px] transition-[height] duration-700",
                      bg,
                      !last && "opacity-75",
                    )}
                    style={{ height: `${(v / max) * 100}%`, minHeight: v ? 3 : 0 }}
                  />
                </div>
              ))}
            </div>
            <span
              className={cn(
                "mt-1.5 text-[11.5px] capitalize sm:text-[12.5px]",
                last ? "font-bold text-ink" : "text-muted",
              )}
            >
              {m.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** «Куда ушли деньги»: расходы периода по статьям. */
function Breakdown({ flow }: { flow: MoneyFlow }) {
  const max = flow.byCategory[0]?.amount ?? 1;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        <span className="block">{`Пришло: ${shortMoney(flow.income)} сом`}</span>
        <span className="block">{`Потратили: ${shortMoney(flow.spent)} сом`}</span>
      </p>
      {flow.byCategory.length === 0 && <p className="text-sm text-muted">Расходов нет.</p>}
      {flow.byCategory.map((c) => (
        <div key={c.code}>
          <div className="flex justify-between gap-3 text-sm">
            <span>{labelOf(expenseCategories, c.code)}</span>
            <b className="tabular-nums">
              {shortMoney(c.amount)}{" "}
              <span className="font-normal text-muted">
                · {flow.spent ? Math.round((c.amount / flow.spent) * 100) : 0}%
              </span>
            </b>
          </div>
          <span className="mt-1 block h-2 overflow-hidden rounded-full bg-track">
            <i
              className="block h-full rounded-full bg-warn"
              style={{ width: `${(c.amount / max) * 100}%` }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

export function Money({
  flow,
  loading,
  error,
  onRetry,
  period,
  onPeriod,
  margins,
}: {
  flow: MoneyFlow | undefined;
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  period: Period;
  onPeriod: (p: Period) => void;
  margins: { p: { id: number; name: string }; m: number }[];
}) {
  const [open, setOpen] = useState(false);
  const left = flow ? flow.income - flow.spent : 0;
  const diff = flow ? flow.income - flow.prevIncome : 0;
  const best = margins[0];
  const worst = margins.at(-1);
  const plate = "rounded-[14px] border px-3.5 py-2.5 text-left";

  return (
    <section className={cn(dxCard(), "h-auto space-y-3.5")}>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h3 className="text-[15px]">Деньги компании</h3>
        <div className="flex items-center gap-3">
          <div className="flex rounded-full border border-line bg-surface2 p-0.5" role="tablist">
            {PERIODS.map(([k, l]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={period === k}
                onClick={() => onPeriod(k)}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 text-[12.5px] text-muted transition",
                  period === k && "bg-green font-semibold text-white",
                )}
              >
                {l}
              </button>
            ))}
          </div>
          <Link to="/finance" className="text-[13px] font-semibold text-green hover:underline">
            Финансы →
          </Link>
        </div>
      </div>

      {error ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-bad">
            {getErrorMessage(error, "Не удалось загрузить деньги")}
          </p>
          <Button size="sm" onClick={onRetry}>
            Повторить
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <div className={cn(plate, "border-info-line bg-info-soft/60")}>
              <span className="flex items-center gap-1.5 text-[12.5px] text-muted">
                <ArrowDownToLine size={14} /> Пришло от заказчиков
              </span>
              <b className="block font-head text-[22px] text-info-ink tabular-nums">
                {loading || !flow ? "—" : `${shortMoney(flow.income)} сом`}
              </b>
              {flow && (
                <span
                  className={cn("text-[12px] font-semibold", diff >= 0 ? "text-ok" : "text-bad")}
                >
                  {diff >= 0 ? "▲ +" : "▼ −"}
                  {shortMoney(Math.abs(diff))} <span>{PREV[period]}</span>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              disabled={!flow}
              className={cn(
                plate,
                "cursor-pointer border-warn-line bg-warn-soft/60 transition hover:-translate-y-0.5 disabled:cursor-default",
              )}
            >
              <span className="flex items-center gap-1.5 text-[12.5px] text-muted">
                <ArrowUpFromLine size={14} /> Потратили
                <span className="ml-auto inline-flex items-center text-[11.5px] font-bold text-warn-ink">
                  куда? <ChevronRight size={13} />
                </span>
              </span>
              <b className="block font-head text-[22px] text-warn-ink tabular-nums">
                {loading || !flow ? "—" : `${shortMoney(flow.spent)} сом`}
              </b>
              {flow && (
                <span className="text-[12px] text-muted">
                  {flow.byCategory.length === 0
                    ? "Расходов нет"
                    : flow.byCategory.slice(0, 3).map((c, i) => (
                        <span key={c.code}>
                          {i > 0 && ", "}
                          <span>{labelOf(expenseCategories, c.code)}</span>
                        </span>
                      ))}
                </span>
              )}
            </button>
            <div className={cn(plate, "border-ok-line bg-ok-soft/60")}>
              <span className="flex items-center gap-1.5 text-[12.5px] text-muted">
                <CircleCheck size={14} /> Осталось
              </span>
              <b
                className={cn(
                  "block font-head text-[22px] tabular-nums",
                  left >= 0 ? "text-ok" : "text-bad",
                )}
              >
                {loading || !flow ? "—" : `${left >= 0 ? "+" : ""}${shortMoney(left)} сом`}
              </b>
              {flow && flow.income > 0 && (
                <span className="text-[12px] text-muted">
                  <span>из каждых 100 сом осталось</span> {Math.round((left / flow.income) * 100)}
                </span>
              )}
            </div>
          </div>

          {flow && <Chart months={flow.months} />}

          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1.5 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Info size={13} />
              <span>Синий — пришло, оранжевый — потратили, зелёная цифра — сколько осталось.</span>
              {flow && <span>{`Суммы: ${unitOf(flow.months).name}`}</span>}
            </span>
            {best && worst && best !== worst && (
              <span>
                <span>Лучшая маржа:</span>{" "}
                <Link
                  to={`/projects/${best.p.id}`}
                  className="font-semibold text-ink hover:underline"
                >
                  {best.p.name} · {Math.round(best.m)}%
                </Link>{" "}
                · <span>Самая низкая:</span>{" "}
                <Link
                  to={`/projects/${worst.p.id}`}
                  className="font-semibold text-bad hover:underline"
                >
                  {worst.p.name} · {Math.round(worst.m)}%
                </Link>
              </span>
            )}
            {flow?.otherCurrency && <span>Суммы в других валютах сюда не входят.</span>}
          </div>
        </>
      )}

      <Modal open={open} onOpenChange={setOpen} title="Куда ушли деньги" size="sm">
        {flow && <Breakdown flow={flow} />}
      </Modal>
    </section>
  );
}
