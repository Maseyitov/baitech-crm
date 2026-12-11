import { describe, expect, it } from "vitest";
import { compareMoney, currencySign, formatMoney } from "./money";

describe("formatMoney", () => {
  it("groups thousands without float conversion", () => {
    expect(formatMoney("1370000.00")).toBe("1 370 000 сом");
    expect(formatMoney("12345678901234567.55", "")).toBe("12 345 678 901 234 567,55");
  });
  it("handles negatives and empty values", () => {
    expect(formatMoney("-95220.50")).toBe("−95 220,50 сом");
    expect(formatMoney(undefined)).toBe("—");
  });
});

describe("compareMoney", () => {
  it("compares decimal strings exactly", () => {
    expect(compareMoney("84000.00", "84000")).toBe(0);
    expect(compareMoney("0.10", "0.09")).toBe(1);
    expect(compareMoney("9999999999999.99", "10000000000000.00")).toBe(-1);
    expect(compareMoney("-5", "0")).toBe(-1);
  });
});

describe("currencySign", () => {
  it("shows KGS as сом", () => {
    expect(currencySign("KGS")).toBe("сом");
    expect(currencySign("USD")).toBe("USD");
  });
});
