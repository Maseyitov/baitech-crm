import { describe, expect, it } from "vitest";
import { addQty, compareQty, formatQty, subQty } from "./qty";

const s = (v: string) => v.replace(/\u00a0/g, " ");

describe("formatQty", () => {
  it("drops trailing zeros only in the fraction", () => {
    expect(formatQty("10")).toBe("10");
    expect(formatQty("10.000")).toBe("10");
    expect(formatQty("100.500")).toBe("100,5");
    expect(formatQty("0")).toBe("0");
  });

  it("groups thousands and adds the unit", () => {
    expect(s(formatQty("1200.000", "м"))).toBe("1 200 м");
    expect(s(formatQty("-3.250"))).toBe("−3,25");
    expect(formatQty(null)).toBe("—");
  });
});

describe("compareQty", () => {
  it("compares decimals exactly", () => {
    expect(compareQty("14.000", "14")).toBe(0);
    expect(compareQty("0.001", "0")).toBe(1);
    expect(compareQty("9.999", "10")).toBe(-1);
    expect(compareQty("-1", "0")).toBe(-1);
  });
});

describe("addQty / subQty", () => {
  it("adds and subtracts without float errors", () => {
    expect(addQty("0.1", "0.2")).toBe("0.300");
    expect(addQty("8", "1,5")).toBe("9.500");
    expect(subQty("10.000", "8.5")).toBe("1.500");
    expect(subQty("1", "2")).toBe("-1.000");
  });
});

describe("пустые количества", () => {
  it("считаются нулём", () => {
    expect(compareQty(undefined, "0")).toBe(0);
    expect(addQty("1.5", null, undefined)).toBe("1.500");
    expect(subQty(undefined, "2")).toBe("-2.000");
  });
});

describe("количество числом от бэкенда", () => {
  it("форматирует и сравнивает числа так же, как строки", () => {
    expect(formatQty(1200)).toBe(formatQty("1200.000"));
    expect(formatQty(2.5, "м")).toBe(formatQty("2.5", "м"));
    expect(formatQty(0)).toBe("0");
    expect(compareQty(12, "12.000")).toBe(0);
    expect(compareQty(-1, 0)).toBe(-1);
  });
});
