import type { BadgeTone } from "@/shared/ui";

export const memberKinds = [
  { code: "own", label: "Наш сотрудник" },
  { code: "external", label: "Из другой компании" },
];

export const teamPaymentKinds = [
  { code: "advance", label: "Аванс" },
  { code: "payout", label: "Выплата" },
  { code: "deduction", label: "Удержание" },
];

export const teamPaymentTone: Record<string, BadgeTone> = {
  advance: "info",
  payout: "ok",
  deduction: "bad",
};
