import { describe, expect, it } from "vitest";
import { normalize } from "./normalize";

describe("normalize", () => {
  it("sends money as a dot-decimal string without spaces", () => {
    const fields = [
      { name: "name", label: "" },
      { name: "price", label: "", type: "money" as const },
    ];
    expect(normalize(fields, { name: "Монтаж", price: "12 500,5" })).toEqual({
      name: "Монтаж",
      price: "12500.5",
    });
  });
});
