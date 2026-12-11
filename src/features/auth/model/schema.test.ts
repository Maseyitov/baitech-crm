import { describe, expect, it } from "vitest";
import { loginSchema } from "./schema";

describe("loginSchema", () => {
  it("accepts valid credentials", () => {
    expect(loginSchema.safeParse({ email: "a@b.uz", password: "secret1" }).success).toBe(true);
  });
  it("rejects bad email and short password", () => {
    const r = loginSchema.safeParse({ email: "nope", password: "123" });
    expect(r.success).toBe(false);
    expect(r.error?.issues).toHaveLength(2);
  });
});
