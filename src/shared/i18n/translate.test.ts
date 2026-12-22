import { describe, expect, it } from "vitest";
import { translate } from "./translate";

describe("translate", () => {
  it("оставляет русский как есть", () => {
    expect(translate("Сохранить", "ru")).toBe("Сохранить");
  });
  it("переводит точное совпадение и сохраняет пробелы вокруг", () => {
    expect(translate(" Сохранить ", "ky")).toBe(" Сактоо ");
  });
  it("переводит подпись поля и «+ …»", () => {
    expect(translate("Статус:", "ky")).toMatch(/:$/);
    expect(translate("+ Добавить смету", "ky")).toBe("+ Смета кошуу");
  });
  it("переводит подпись со значением и не трогает значение", () => {
    expect(translate("Готовность: 42%", "ky")).toBe("Даярдык: 42%");
  });
  it("не трогает незнакомый текст и данные", () => {
    expect(translate("СКС офиса «Манас»", "ky")).toBe("СКС офиса «Манас»");
    expect(translate("DEMO-5", "ky")).toBe("DEMO-5");
  });

  it("переводит сокращённые суммы", () => {
    expect(translate("600 тыс", "ky")).toBe("600 миң");
    expect(translate("4,7 млн сом", "ky")).toBe("4,7 млн сом");
  });
});
