import { describe, expect, it, vi } from "vitest";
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

describe("chat send payload", () => {
  it("sends reply_to only when replying", async () => {
    const { api } = await import("@/shared/api");
    const { chatApi } = await import("./chatApi");
    const post = vi
      .spyOn(api, "post")
      .mockResolvedValue({ data: { id: 9, author: 1, text: "x", at: "" } });
    await chatApi.send("obj:5", { text: "Привет", reply_to: null });
    expect(post).toHaveBeenLastCalledWith("/chat/channels/obj%3A5/messages/", { text: "Привет" });
    await chatApi.send("obj:5", { text: "Да", reply_to: 4 });
    expect(post).toHaveBeenLastCalledWith("/chat/channels/obj%3A5/messages/", {
      text: "Да",
      reply_to: 4,
    });
    post.mockRestore();
  });
});
