import type { Option } from "@/entities/meta";

const opts = (pairs: Record<string, string>): Option[] =>
  Object.entries(pairs).map(([code, label]) => ({ code, label }));

export const clientKinds = opts({ company: "Компания", person: "Частное лицо" });

export const leadSources = opts({
  call: "Звонок",
  site: "Сайт",
  referral: "Рекомендация",
  repeat: "Повторный клиент",
  other: "Другое",
});

/** Порядок — этапы воронки слева направо. */
export const leadStatuses = opts({
  new: "Новое",
  work: "В работе",
  offer: "КП отправлено",
  won: "Выиграно",
  lost: "Потеряно",
});

export const offerStatuses = opts({
  draft: "Черновик",
  review: "На согласовании",
  approved: "Согласовано",
  sent: "Отправлено",
  accepted: "Принято клиентом",
  rejected: "Отклонено",
  archived: "Заменено новой версией",
});

export const offerLineKinds = opts({ goods: "Товар", service: "Услуга" });

export const contractStatuses = opts({
  draft: "Проект договора",
  signed: "Подписан",
  running: "Исполняется",
  closed: "Закрыт",
});

export const estimateCategories = opts({
  equipment: "Оборудование",
  materials: "Материалы",
  mount: "Монтаж",
  design: "Проектирование",
  pnr: "Испытания и ПНР",
  pto: "ПТО",
  logistics: "Логистика",
  transport: "Транспорт",
  machines: "Техника",
  other: "Прочее",
});

type Tone = "neutral" | "ok" | "warn" | "bad" | "info";

export const salesTone: Record<string, Tone> = {
  new: "info",
  work: "warn",
  offer: "info",
  won: "ok",
  lost: "bad",
  draft: "neutral",
  review: "warn",
  approved: "info",
  sent: "info",
  accepted: "ok",
  rejected: "bad",
  archived: "neutral",
  signed: "info",
  running: "warn",
  closed: "ok",
};

export type OfferAction =
  "send" | "review" | "approve" | "reject" | "accept" | "reopen" | "plan" | "version";

/**
 * Какие действия предлагать в каждом статусе. Окончательно переход проверяет сервер:
 * на недопустимый он отвечает 400 с объяснением, которое мы показываем.
 */
export const offerActions: Record<string, OfferAction[]> = {
  draft: ["review", "send"],
  review: ["approve", "reject", "reopen"],
  approved: ["send", "reopen"],
  sent: ["accept", "reject", "reopen"],
  accepted: ["reopen"],
  rejected: ["reopen"],
  archived: [],
};

export const offerActionLabels: Record<OfferAction, string> = {
  send: "Отправлено клиенту",
  review: "На согласование",
  approve: "Согласовать",
  reject: "Отклонить",
  accept: "Принято клиентом",
  reopen: "Вернуть в черновик",
  plan: "В план продаж",
  version: "Новая версия",
};
