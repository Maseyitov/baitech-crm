const NBSP = String.fromCharCode(160);

/** Форматирует денежную строку ("1250000.00") без перевода во float: 1 250 000,00. */
export function formatMoney(value: string | null | undefined, currency = "сом") {
  if (value == null || value === "") return "—";
  const negative = value.startsWith("-");
  const [int = "0", frac] = value.replace(/^[-+]/, "").split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const cents = frac && /[1-9]/.test(frac) ? `,${frac.padEnd(2, "0").slice(0, 2)}` : "";
  return `${negative ? "−" : ""}${grouped}${cents}${currency ? `${NBSP}${currency}` : ""}`;
}

/** Подпись валюты: KGS — «сом», остальные кодом. */
export const currencySign = (code: string | null | undefined) =>
  !code || code === "KGS" ? "сом" : code;

const toCents = (value: string) => {
  const negative = value.trim().startsWith("-");
  const [int = "0", frac = ""] = value.trim().replace(/^[-+]/, "").split(".");
  const cents = BigInt(int || "0") * 100n + BigInt((frac + "00").slice(0, 2));
  return negative ? -cents : cents;
};

/** Сравнение денежных строк без float: −1, 0 или 1. */
export function compareMoney(a: string, b: string) {
  const d = toCents(a) - toCents(b);
  return d === 0n ? 0 : d > 0n ? 1 : -1;
}
