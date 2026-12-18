import { describe, expect, it } from "vitest";
import { dayLabel, grouped, shortWhen } from "./time";

const now = new Date("2026-12-18T12:00:00");

describe("chat time labels", () => {
  it("names today and yesterday", () => {
    expect(dayLabel("2026-12-18T09:00:00", now)).toBe("Сегодня");
    expect(dayLabel("2026-12-17T23:00:00", now)).toBe("Вчера");
    expect(dayLabel("2026-12-01T10:00:00", now)).toContain("декабря");
    expect(dayLabel("bad", now)).toBe("");
  });
  it("short list time", () => {
    expect(shortWhen("2026-12-18T09:05:00", now)).toBe("09:05");
    expect(shortWhen("2026-12-17T09:05:00", now)).toBe("вчера");
    expect(shortWhen(undefined, now)).toBe("");
  });
  it("groups close messages of one author", () => {
    const a = { author: 1, at: "2026-12-18T09:00:00" };
    expect(grouped(a, { author: 1, at: "2026-12-18T09:03:00" })).toBe(true);
    expect(grouped(a, { author: 2, at: "2026-12-18T09:01:00" })).toBe(false);
    expect(grouped(a, { author: 1, at: "2026-12-18T09:10:00" })).toBe(false);
  });
});
