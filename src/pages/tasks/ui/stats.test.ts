import { describe, expect, it } from "vitest";
import type { PlanItem } from "@/entities/plan";
import { gprStats } from "./stats";

const item = (p: Partial<PlanItem>) =>
  ({ status: "todo", volume: "10", checked: "0", claimed: "0", ...p }) as PlanItem;

describe("gprStats", () => {
  it("sums period, percent, progress and lateness", () => {
    const s = gprStats(
      [
        item({ start_date: "2026-12-01", due_date: "2026-12-10", status: "accepted" }),
        item({ start_date: "2026-11-20", due_date: "2027-01-05", checked: "5", status: "review" }),
        item({ due_date: "2026-12-05" }),
      ],
      "2026-12-18",
    );
    expect(s).toEqual({
      count: 3,
      start: "2026-11-20",
      end: "2027-01-05",
      percent: 50,
      inProgress: 1,
      done: 1,
      late: 1,
    });
  });
  it("empty", () => expect(gprStats([]).percent).toBe(0));
});
