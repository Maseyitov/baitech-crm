import { useState } from "react";
import { Building2, CircleCheckBig, FileSignature, HandCoins } from "lucide-react";
import { hasPermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { firstName } from "@/shared/lib/person";
import { Button, Card } from "@/shared/ui";
import { shortMoney, useMoneyFlow, type Period } from "./model/money";
import { useDashboardData } from "./model/useDashboardData";
import { Hero } from "./ui/Hero";
import { Kpis, type Kpi } from "./ui/Kpis";
import { Money } from "./ui/Money";
import { Objects } from "./ui/Objects";
import { Side } from "./ui/Side";

/** Главная: шапка, карточки, деньги компании, объекты; справа календарь, задачи, важное. */
export function DashboardPage() {
  const d = useDashboardData();
  const [period, setPeriod] = useState<Period>("month");
  const canMoney = hasPermission(d.me, "fin.payments") && hasPermission(d.me, "fin.expenses");
  const money = useMoneyFlow(canMoney, period);
  // Шапка всегда сравнивает месяц с прошлым, даже если в блоке денег выбран год.
  const month = useMoneyFlow(canMoney, "month");
  const m = month.flow;

  const kpis: Kpi[] = [];
  if (d.pv) {
    kpis.push(
      {
        label: "Объекты в работе",
        value: d.projects.isSuccess ? d.rows.length : null,
        icon: Building2,
        tone: "info",
        note: d.lateCount ? `Отстают от графика: ${d.lateCount}` : "Все идут по графику",
        noteTone: d.lateCount ? "bad" : "ok",
        to: "/projects",
      },
      {
        label: "Сданы в этом году",
        value: d.doneThisYear ?? null,
        icon: CircleCheckBig,
        tone: "green",
        to: "/projects",
      },
    );
  }
  if (d.acts !== undefined)
    kpis.push({
      label: "Акты не подписаны",
      value: d.acts?.count ?? null,
      icon: FileSignature,
      tone: "warn",
      note: d.acts?.count ? `${shortMoney(d.acts.sum)} сом` : undefined,
      noteTone: "warn",
      to: "/acts",
    });
  if (d.debt !== undefined)
    kpis.push({
      label: "Дебиторка — ждём оплату",
      value: d.debt?.sum ?? null,
      format: (v) => `${shortMoney(v)}`,
      icon: HandCoins,
      tone: d.debt?.sum ? "bad" : "green",
      note: d.debt ? `Объектов: ${d.debt.objects}` : undefined,
      to: "/finance",
    });

  const updatedAt = Math.max(d.projects.dataUpdatedAt, d.counters.dataUpdatedAt);

  return (
    <div className="grid max-w-[1440px] gap-3.5 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-3.5 [&>*]:shrink-0">
        <Hero
          name={firstName(d.me?.full_name)}
          inWork={d.pv && d.projects.isSuccess ? d.rows.length : undefined}
          late={d.lateCount}
          avgReady={d.avgReady}
          income={
            canMoney
              ? m
                ? {
                    value: m.income,
                    change: m.prevIncome
                      ? Math.round(((m.income - m.prevIncome) / m.prevIncome) * 100)
                      : null,
                  }
                : null
              : undefined
          }
          updatedAt={updatedAt}
        />
        {d.pv && d.projects.isError && (
          <Card className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-bad">
              {getErrorMessage(d.projects.error, "Не удалось загрузить объекты")}
            </p>
            <Button size="sm" onClick={() => d.projects.refetch()}>
              Повторить
            </Button>
          </Card>
        )}
        {kpis.length > 0 && <Kpis items={kpis} />}
        {canMoney && (
          <Money
            flow={money.flow}
            loading={money.isLoading}
            error={money.error}
            onRetry={money.refetch}
            period={period}
            onPeriod={setPeriod}
            margins={d.margins}
          />
        )}
        {d.pv && d.projects.isSuccess && <Objects rows={d.rows} problems={d.problemCount} />}
      </div>
      <Side me={d.me?.id} projects={d.rows.map((r) => r.p)} pv={d.pv} />
    </div>
  );
}
