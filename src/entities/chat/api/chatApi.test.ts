import { describe, expect, it } from "vitest";
import { listOf, toChannel, toMessage } from "./chatApi";

describe("chat response parsing", () => {
  it("accepts every list shape", () => {
    const a = [{ id: 1 }];
    expect(listOf(a)).toEqual(a);
    expect(listOf([a])).toEqual(a);
    expect(listOf({ results: a })).toEqual(a);
    expect(listOf({ messages: a }, "messages")).toEqual(a);
    expect(listOf({ detail: "x" })).toEqual([]);
    expect(listOf(null)).toEqual([]);
  });
  it("guesses channel section from code", () => {
    expect(toChannel({ code: "obj:5", name: "Объект" }).section).toBe("o");
    expect(toChannel({ code: "dm:1:2", name: "Аня" }).section).toBe("d");
    expect(toChannel({ code: "general" })).toEqual({
      code: "general",
      name: "general",
      section: "g",
      unread: 0,
    });
  });
  it("reads author as id or object and created_at as time", () => {
    const m = toMessage({
      id: 5,
      author: { id: 3, full_name: "Айбек" },
      text: "Привет",
      created_at: "2026-12-01T10:00:00Z",
    });
    expect(m).toMatchObject({ id: 5, author: 3, name: "Айбек", at: "2026-12-01T10:00:00Z" });
    expect(toMessage({ id: 6, author: 7, name: "Б", text: "", at: "x" }).author).toBe(7);
  });
});
