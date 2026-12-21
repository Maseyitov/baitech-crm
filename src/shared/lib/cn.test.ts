import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("merges conflicting tailwind classes, last wins", () => {
    expect(cn("px-2 py-1", { hidden: false }, "px-4")).toBe("py-1 px-4");
  });
});
