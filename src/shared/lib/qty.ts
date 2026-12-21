const NBSP = String.fromCharCode(160);

/** Бэкенд отдаёт количество строкой ("12.000") или числом (12) — приводим к строке. */
const asQtyString = (v: string | number) =>
  typeof v === "number"
    ? Number.isFinite(v)
      ? String(v).includes("e")
        ? v.toFixed(3)
        : String(v)
      : ""
    : String(v);

/**
 * Количество из строки decimal ("1200.000", "10", "0") без float:
 * лишние нули дробной части убираются, тысячи разделяются — 1 200, 2,5.
 */
export function formatQty(raw: string | number | null | undefined, unit?: string | null) {
  if (raw == null || raw === "") return "—";
  const value = asQtyString(raw).trim();
  if (value === "") return "—";
  const negative = value.startsWith("-");
  const [int = "0", frac = ""] = value.replace(/^[-+]/, "").split(".");
  const grouped = (int.replace(/^0+(?=\d)/, "") || "0").replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const tail = frac.replace(/0+$/, "");
  const text = `${negative ? "−" : ""}${grouped}${tail ? `,${tail}` : ""}`;
  return unit ? `${text}${NBSP}${unit}` : text;
}

type QtyIn = string | number | null | undefined;

/** Количество в тысячных долях (BigInt), чтобы считать без float. Пусто — ноль. */
const toMilli = (v: QtyIn) => {
  const t = (v == null ? "" : asQtyString(v)).trim().replace(",", ".");
  // Не число (мусор от сервера) — ноль, а не падение страницы.
  if (!/^[-+]?\d*(\.\d*)?$/.test(t)) return 0n;
  const negative = t.startsWith("-");
  const [int = "0", frac = ""] = t.replace(/^[-+]/, "").split(".");
  const n = BigInt(int || "0") * 1000n + BigInt((frac + "000").slice(0, 3));
  return negative ? -n : n;
};

const fromMilli = (n: bigint) => {
  const negative = n < 0n;
  const abs = negative ? -n : n;
  const frac = String(abs % 1000n).padStart(3, "0");
  return `${negative ? "-" : ""}${abs / 1000n}.${frac}`;
};

/** Сравнение количеств (до 3 знаков) без float: −1, 0 или 1. */
export function compareQty(a: QtyIn, b: QtyIn) {
  const d = toMilli(a) - toMilli(b);
  return d === 0n ? 0 : d > 0n ? 1 : -1;
}

/** Сумма количеств строкой "12.500". */
export const addQty = (...values: QtyIn[]) =>
  fromMilli(values.reduce((sum, v) => sum + toMilli(v), 0n));

/** Разность количеств строкой. */
export const subQty = (a: QtyIn, b: QtyIn) => fromMilli(toMilli(a) - toMilli(b));
