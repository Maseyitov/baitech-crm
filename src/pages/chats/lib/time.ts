const LOCALE = "ru-RU";

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

const valid = (iso: string | undefined) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const sameDay = (a: string, b: string) => {
  const x = valid(a);
  const y = valid(b);
  return !!x && !!y && dayKey(x) === dayKey(y);
};

/** «Сегодня», «Вчера», «18 декабря», «3 мая 2025». */
export function dayLabel(iso: string, now = new Date()) {
  const d = valid(iso);
  if (!d) return "";
  const y = new Date(now.getTime() - 86_400_000);
  if (dayKey(d) === dayKey(now)) return "Сегодня";
  if (dayKey(d) === dayKey(y)) return "Вчера";
  return d.toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "long",
    year: d.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}

/** 09:41 */
export function hhmm(iso: string) {
  const d = valid(iso);
  return d
    ? d.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit", hour12: false })
    : "";
}

/** Время в списке чатов: сегодня — часы, вчера — «вчера», на неделе — день, иначе дата. */
export function shortWhen(iso: string | undefined, now = new Date()) {
  const d = valid(iso);
  if (!d) return "";
  const label = dayLabel(iso!, now);
  if (label === "Сегодня") return hhmm(iso!);
  if (label === "Вчера") return "вчера";
  const days = (now.getTime() - d.getTime()) / 86_400_000;
  if (days < 6) return d.toLocaleDateString(LOCALE, { weekday: "short" });
  return d.toLocaleDateString(LOCALE, { day: "2-digit", month: "2-digit" });
}

/** Два сообщения одного автора подряд с разницей меньше 5 минут — одна группа. */
export function grouped(a: { author: number; at: string }, b: { author: number; at: string }) {
  if (a.author !== b.author || !sameDay(a.at, b.at)) return false;
  return Math.abs(new Date(b.at).getTime() - new Date(a.at).getTime()) < 5 * 60_000;
}
