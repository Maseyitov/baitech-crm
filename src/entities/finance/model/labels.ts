import type { Option } from "@/entities/meta";

const opts = (pairs: Record<string, string>): Option[] =>
  Object.entries(pairs).map(([code, label]) => ({ code, label }));

/** Коды из Swagger. Неизвестный код показываем как есть (labelOf). */
export const expenseCategories = opts({
  equipment: "Оборудование",
  stock: "Материалы (закупка на склад)",
  mount: "Монтаж",
  design: "Проектирование",
  pnr: "ПНР",
  pto: "ПТО",
  contractors: "Подрядчики",
  delivery: "Доставка",
  cargo: "Карго",
  transport: "Транспорт",
  machines: "Техника",
  lodging: "Размещение",
  trips: "Командировки",
  customs: "Таможенные расходы",
  overhead: "Накладные расходы",
  taxes: "Налоги",
  other: "Прочее",
});

export const expenseKinds = opts({ commit: "Обязательство", accrued: "Начислен" });

export const currencies = opts({
  KGS: "KGS",
  USD: "USD",
  RUB: "RUB",
  EUR: "EUR",
  KZT: "KZT",
  CNY: "CNY",
});

export const paymentKinds = opts({
  advance: "Аванс заказчика",
  act: "Оплата по акту",
  other: "Прочее поступление",
});

export const actForms = opts({
  avr: "АВР",
  ks2: "КС-2",
  ks3: "КС-3",
  torg12: "ТОРГ-12",
  upd: "УПД",
  other: "Иная согласованная форма",
});

export const actStatuses = opts({
  draft: "Черновик",
  prepared: "Подготовлен",
  sent: "Передан заказчику",
  accepted: "Принят заказчиком",
});

export const rewardKinds = opts({
  fixed: "Фиксированная сумма",
  pct_project: "Процент от проекта",
  pct_services: "Процент от услуг",
  pct_profit: "Процент от прибыли до распределения",
  combined: "Комбинированный",
});

export const rewardBases = opts({
  contract: "Договорная сумма",
  accepted: "Принятая выручка",
  services: "Принятые услуги",
  profit0: "Прибыль до распределения",
});

export const rewardStatuses = opts({
  calc: "Расчёт",
  approved: "Согласовано",
  accrued: "Начислено",
  allowed: "Разрешено к выплате",
});

export const payKitStatuses = opts({
  draft: "Собирается",
  ready: "Собран",
  sent: "Отправлен заказчику",
  paid: "Оплачен",
});

type Tone = "neutral" | "ok" | "warn" | "bad" | "info";

/** Цвет статуса: черновик серый, в работе синий, готово зелёный. */
export const statusTone: Record<string, Tone> = {
  draft: "neutral",
  calc: "neutral",
  prepared: "info",
  ready: "info",
  approved: "info",
  sent: "warn",
  accrued: "warn",
  accepted: "ok",
  allowed: "ok",
  paid: "ok",
};
