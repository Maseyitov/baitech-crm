import { describe, expect, it } from "vitest";
import { resolveFileUrl } from "./files";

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
