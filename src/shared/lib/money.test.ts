import { describe, expect, it } from "vitest";
import { formatMoney } from "./money";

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
