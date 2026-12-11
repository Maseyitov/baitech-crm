import { describe, expect, it } from "vitest";
import { changedFields, normalize, toFormValues } from "./normalize";
import type { DictionaryField } from "./types";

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

  it("converts refs to numbers and empty optional values to null", () => {
    const fields: DictionaryField[] = [
      { name: "project", label: "", type: "ref" },
      { name: "contract", label: "", type: "ref" },
      { name: "paid_on", label: "", type: "date" },
      { name: "paid_amount", label: "", type: "money" },
      { name: "note", label: "" },
      { name: "has_act", label: "", type: "checkbox" },
    ];
    expect(
      normalize(fields, {
        project: "5",
        contract: "",
        paid_on: "",
        paid_amount: "",
        note: "",
        has_act: true,
      }),
    ).toEqual({
      project: 5,
      contract: null,
      paid_on: null,
      paid_amount: null,
      note: "",
      has_act: true,
    });
  });

  it("maps a record back to form values", () => {
    const fields: DictionaryField[] = [
      { name: "project", label: "", type: "ref" },
      { name: "paid_on", label: "", type: "date" },
      { name: "has_ks", label: "", type: "checkbox" },
    ];
    expect(toFormValues(fields, { project: 5, paid_on: null, has_ks: true })).toEqual({
      project: "5",
      paid_on: "",
      has_ks: true,
    });
  });
});

describe("changedFields", () => {
  it("returns only changed values for PATCH", () => {
    const fields: DictionaryField[] = [
      { name: "title", label: "" },
      { name: "amount", label: "", type: "money" },
      { name: "client", label: "", type: "lookup" },
    ];
    const initial = { title: "КП", amount: "100.00", client: "8" };
    expect(changedFields(fields, { title: "КП", amount: "100.00", client: "9" }, initial)).toEqual({
      client: 9,
    });
    expect(changedFields(fields, initial, initial)).toEqual({});
  });
});
