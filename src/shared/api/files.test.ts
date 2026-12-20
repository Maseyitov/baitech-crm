import { describe, expect, it } from "vitest";
import { isSafeInline, resolveFileUrl } from "./files";

describe("resolveFileUrl", () => {
  it("resolves a file path against the API host", () => {
    // В тестах VITE_API_URL = http://localhost:3000/api
    expect(resolveFileUrl("/api/v1/files/projects.estimate/5/file/")).toBe(
      "http://localhost:3000/api/v1/files/projects.estimate/5/file/",
    );
  });
  it("keeps absolute URLs", () => {
    expect(resolveFileUrl("https://crm.baitech.kg/api/v1/files/a/1/file/")).toBe(
      "https://crm.baitech.kg/api/v1/files/a/1/file/",
    );
  });
});

describe("isSafeInline", () => {
  it("shows PDF, images and text in the browser", () => {
    for (const t of ["application/pdf", "image/png", "image/jpeg", "text/plain; charset=utf-8"])
      expect(isSafeInline(t)).toBe(true);
  });
  it("never opens types that can run scripts", () => {
    for (const t of ["text/html", "image/svg+xml", "application/xhtml+xml", "text/xml", ""])
      expect(isSafeInline(t)).toBe(false);
  });
});
