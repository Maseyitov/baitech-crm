import { describe, expect, it } from "vitest";
import { loginSchema } from "./schema";

describe("loginSchema", () => {
  it("accepts valid credentials", () => {
    expect(loginSchema.safeParse({ email: "founder@baitech.kg", password: "x" }).success).toBe(
      true,
    );
  });
  it("rejects bad email and empty password", () => {
    const r = loginSchema.safeParse({ email: "nope", password: "" });
    expect(r.error?.issues).toHaveLength(2);
  });
});
