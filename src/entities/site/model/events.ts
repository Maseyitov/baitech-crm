export type EventTone = "bad" | "warn" | "ok" | "info";

/**
 * Характер события. Вида события сервер не отдаёт, поэтому смотрим на признак денег и текст:
 * bad — препятствие или замечание, warn — просрочка или доработка,
 * ok — деньги, приёмка, сдача; info — остальное.
 */
export function eventTone(e: { text: string; money: boolean }): EventTone {
  const t = e.text.toLowerCase();
  if (/препятстви|замечани/.test(t)) return "bad";
  if (/просроч|отста|доработк|отклон|возвра/.test(t)) return "warn";
  if (e.money || /оплат|поступ|принят|приня|сдан|подписан|закрыт/.test(t)) return "ok";
  return "info";
}
