import { describe, expect, it } from "vitest";
import { safeReturnPath } from "./returnPath";

describe("safeReturnPath", () => {
  it("returns to the page the user was opening", () => {
    expect(
      safeReturnPath({ from: { pathname: "/projects/5/tasks", search: "?q=1", hash: "" } }),
    ).toBe("/projects/5/tasks?q=1");
  });
  it("falls back to the home page for anything outside the site", () => {
    expect(safeReturnPath(null)).toBe("/");
    expect(safeReturnPath({ from: { pathname: "//evil.example" } })).toBe("/");
    expect(safeReturnPath({ from: { pathname: "/\\evil.example" } })).toBe("/");
    expect(safeReturnPath({ from: { pathname: "https://evil.example" } })).toBe("/");
    expect(safeReturnPath({ from: { pathname: "/login" } })).toBe("/");
  });
});
