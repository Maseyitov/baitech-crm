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
