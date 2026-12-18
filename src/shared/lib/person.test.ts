import { describe, expect, it } from "vitest";
import { firstName } from "./person";

describe("firstName", () => {
  it("берёт имя из «Фамилия Имя Отчество»", () => {
    expect(firstName("Эркинов Бекзат Алмазович")).toBe("Бекзат");
  });
  it("одно слово и пусто", () => {
    expect(firstName("Бекзат")).toBe("Бекзат");
    expect(firstName(" ")).toBe("");
    expect(firstName(undefined)).toBe("");
  });
});
