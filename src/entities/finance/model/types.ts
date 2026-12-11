import type { Decimal } from "@/shared/api";

/**
 * Право fin.budget или fin.profit. Без fin.profit поля прибыли
 * (profit, profit_before_rewards, margin, forecast, rewards_accrued, rewards_paid) не приходят.
 */
export interface ProjectFinanceSummary {
  contract_total: Decimal;
  revenue: Decimal;
  received: Decimal;
  receivable: Decimal;
  expenses: Decimal;
  acts_signed: Decimal;
  plan_cost: Decimal;
  cash: Decimal;
  final: boolean;
  profit?: Decimal;
  profit_before_rewards?: Decimal;
  margin?: Decimal;
  forecast?: Decimal;
  rewards_accrued?: Decimal;
  rewards_paid?: Decimal;
}
