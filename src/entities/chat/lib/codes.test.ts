import { describe, expect, it } from "vitest";
import { canPin, dmCode } from "./codes";

describe("chat codes", () => {
  it("orders ids in dm codes", () => {
    expect(dmCode(7, 3)).toBe("dm:3:7");
    expect(dmCode(3, 7)).toBe("dm:3:7");
  });
  it("forbids pinning in project chats", () => {
    expect(canPin("obj:5")).toBe(false);
    expect(canPin("general")).toBe(true);
  });
});
