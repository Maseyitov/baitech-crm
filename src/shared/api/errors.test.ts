import { describe, expect, it, vi } from "vitest";
import { AxiosError, AxiosHeaders } from "axios";
import { applyServerErrors, getErrorMessage } from "./errors";

const httpError = (status: number, data: unknown) =>
  new AxiosError("fail", "ERR", undefined, undefined, {
    status,
    data,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe("applyServerErrors", () => {
  it("puts field errors on fields and returns the rest", () => {
    const setError = vi.fn();
    const rest = applyServerErrors(
      httpError(400, { phone: ["Неверный формат."], non_field_errors: ["Общая ошибка"] }),
      setError,
      ["full_name", "phone"],
    );
    expect(setError).toHaveBeenCalledWith("phone", { message: "Неверный формат." });
    expect(rest).toBe("Общая ошибка");
  });

  it("returns detail for 403", () => {
    expect(applyServerErrors(httpError(403, { detail: "Нет прав" }), vi.fn(), [])).toBe("Нет прав");
  });
});

describe("getErrorMessage", () => {
  it("reports a network error", () => {
    expect(getErrorMessage(new AxiosError("Network Error"))).toMatch(
      /связаться с сервером|Нет интернета/,
    );
  });
});

describe("server and network errors", () => {
  it("explains 502 from nginx instead of showing raw HTML", () => {
    expect(getErrorMessage(httpError(502, "<html>Bad Gateway</html>"))).toMatch(
      /Сервер сейчас недоступен/,
    );
  });
  it("uses own text for 403 without detail", () => {
    expect(getErrorMessage(httpError(403, {}))).toMatch(/нет прав/);
  });
});
